import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  ArrowLeft, Camera, CameraOff, Play, Square, RotateCcw,
  CheckCircle, AlertTriangle, Timer, Trophy, Target, Info
} from 'lucide-react';

export default function Practice() {
  const { poseId } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [pose, setPose] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [practicing, setPracticing] = useState(false);
  const [currentAccuracy, setCurrentAccuracy] = useState(0);
  const [holdTime, setHoldTime] = useState(0);
  const [feedback, setFeedback] = useState([]);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [sessionResult, setSessionResult] = useState(null);
  const [poseDetected, setPoseDetected] = useState(false);
  const [saving, setSaving] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const poseLandmarkerRef = useRef(null);
  const animationFrameRef = useRef(null);
  const holdTimerRef = useRef(null);
  const accuracyHistoryRef = useRef([]);

  // Fetch pose data
  useEffect(() => {
    api.get(`/poses/${poseId}`)
      .then(res => setPose(res.data.pose))
      .catch(() => navigate('/poses'))
      .finally(() => setLoading(false));
  }, [poseId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);

      // Load MediaPipe
      await loadMediaPipe();
    } catch (err) {
      console.error('Camera error:', err);
      alert('Unable to access camera. Please allow camera permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    setPracticing(false);
  };

  const loadMediaPipe = async () => {
    try {
      const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
      const { PoseLandmarker, FilesetResolver, DrawingUtils } = vision;

      const filesetResolver = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );

      const poseLandmarker = await PoseLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numPoses: 1
      });

      poseLandmarkerRef.current = poseLandmarker;
    } catch (err) {
      console.error('MediaPipe load error:', err);
    }
  };

  const startPractice = () => {
    if (!poseLandmarkerRef.current) {
      alert('Pose detection is still loading. Please wait a moment.');
      return;
    }
    setPracticing(true);
    setHoldTime(0);
    setCurrentAccuracy(0);
    setFeedback([]);
    setSessionComplete(false);
    setSessionResult(null);
    accuracyHistoryRef.current = [];

    // Start detection loop
    detectPose();

    // Start hold timer
    holdTimerRef.current = setInterval(() => {
      setHoldTime(prev => {
        const next = prev + 1;
        if (next >= pose.duration) {
          finishPractice();
        }
        return next;
      });
    }, 1000);
  };

  const detectPose = () => {
    if (!videoRef.current || !canvasRef.current || !poseLandmarkerRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const detect = () => {
      if (!poseLandmarkerRef.current || !video.videoWidth) {
        animationFrameRef.current = requestAnimationFrame(detect);
        return;
      }

      const result = poseLandmarkerRef.current.detectForVideo(video, performance.now());
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw video frame (mirrored)
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
      ctx.restore();

      if (result.landmarks && result.landmarks.length > 0) {
        const landmarks = result.landmarks[0];
        setPoseDetected(true);

        // Draw skeleton
        drawSkeleton(ctx, landmarks, canvas.width, canvas.height);

        // Calculate accuracy if pose data available
        if (pose?.angles) {
          const { accuracy, jointFeedback } = calculateAccuracy(landmarks, pose);
          setCurrentAccuracy(accuracy);
          setFeedback(jointFeedback);
          accuracyHistoryRef.current.push(accuracy);
        }
      } else {
        setPoseDetected(false);
      }

      animationFrameRef.current = requestAnimationFrame(detect);
    };

    detect();
  };

  const finishPractice = useCallback(async () => {
    setPracticing(false);
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);

    const avgAccuracy = accuracyHistoryRef.current.length > 0
      ? accuracyHistoryRef.current.reduce((a, b) => a + b, 0) / accuracyHistoryRef.current.length
      : 0;

    const pointsEarned = Math.round((avgAccuracy / 100) * (pose?.points || 10));

    const result = {
      accuracy: Math.round(avgAccuracy),
      holdDuration: holdTime,
      pointsEarned,
    };
    setSessionResult(result);
    setSessionComplete(true);

    // Save to backend
    setSaving(true);
    try {
      await api.post('/sessions', {
        duration: holdTime,
        posesAttempted: [{
          poseId: pose.id,
          poseName: pose.englishName,
          accuracy: Math.round(avgAccuracy),
          holdDuration: holdTime,
          pointsEarned,
          feedback: feedback.map(f => ({
            joint: f.joint,
            message: f.message,
            deviation: f.deviation || 0
          }))
        }]
      });
      await refreshUser();
    } catch (err) {
      console.error('Failed to save session:', err);
    } finally {
      setSaving(false);
    }
  }, [holdTime, feedback, pose, refreshUser]);

  const resetPractice = () => {
    setSessionComplete(false);
    setSessionResult(null);
    setHoldTime(0);
    setCurrentAccuracy(0);
    setFeedback([]);
    accuracyHistoryRef.current = [];
  };

  if (loading || !pose) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-primary-500/30 border-t-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          to="/poses"
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-surface-200 hover:text-white hover:bg-white/10 transition-all"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-white">{pose.englishName}</h1>
          <p className="text-sm text-accent-400">{pose.name}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Video / Canvas area */}
        <div className="lg:col-span-2">
          <div className="glass rounded-2xl overflow-hidden relative">
            {/* Camera view */}
            <div className="relative aspect-video bg-surface-900 flex items-center justify-center">
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover hidden"
                playsInline
                muted
              />
              <canvas
                ref={canvasRef}
                className={`absolute inset-0 w-full h-full object-cover ${cameraActive ? '' : 'hidden'}`}
              />

              {!cameraActive && (
                <div className="text-center z-10">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary-500/10 flex items-center justify-center">
                    <Camera size={32} className="text-primary-400" />
                  </div>
                  <p className="text-surface-200 text-sm mb-4">Enable camera to start practice</p>
                  <button
                    onClick={startCamera}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    Start Camera
                  </button>
                </div>
              )}

              {/* Overlay controls */}
              {cameraActive && !sessionComplete && (
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-10">
                  <div className="flex items-center gap-3">
                    {/* Accuracy indicator */}
                    <div className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                      currentAccuracy >= 80 ? 'bg-yoga-emerald/20 text-yoga-emerald' :
                      currentAccuracy >= 50 ? 'bg-yoga-warm/20 text-yoga-warm' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      <Target size={12} className="inline mr-1" />
                      {Math.round(currentAccuracy)}%
                    </div>

                    {/* Timer */}
                    {practicing && (
                      <div className="px-3 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold">
                        <Timer size={12} className="inline mr-1" />
                        {holdTime}s / {pose.duration}s
                      </div>
                    )}

                    {/* Pose detected indicator */}
                    <div className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                      poseDetected ? 'bg-yoga-emerald/20 text-yoga-emerald' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {poseDetected ? '● Body Detected' : '○ No Body'}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {!practicing ? (
                      <button
                        onClick={startPractice}
                        className="px-4 py-2 rounded-xl bg-yoga-emerald/20 text-yoga-emerald text-sm font-semibold hover:bg-yoga-emerald/30 transition-colors flex items-center gap-1.5"
                      >
                        <Play size={14} />
                        Start
                      </button>
                    ) : (
                      <button
                        onClick={finishPractice}
                        className="px-4 py-2 rounded-xl bg-red-500/20 text-red-400 text-sm font-semibold hover:bg-red-500/30 transition-colors flex items-center gap-1.5"
                      >
                        <Square size={14} />
                        Stop
                      </button>
                    )}
                    <button
                      onClick={stopCamera}
                      className="p-2 rounded-xl bg-white/10 text-surface-200 hover:text-white transition-colors"
                    >
                      <CameraOff size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Session Complete overlay */}
          {sessionComplete && sessionResult && (
            <div className="glass rounded-2xl p-8 mt-4 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yoga-emerald/20 flex items-center justify-center">
                <CheckCircle size={32} className="text-yoga-emerald" />
              </div>
              <h2 className="font-display font-bold text-2xl text-white mb-2">Practice Complete!</h2>
              <p className="text-surface-200 text-sm mb-6">Great job on your {pose.englishName} session.</p>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-white/5">
                  <Target size={18} className="mx-auto mb-2 text-primary-400" />
                  <p className="font-display font-bold text-xl text-white">{sessionResult.accuracy}%</p>
                  <p className="text-xs text-surface-200">Accuracy</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5">
                  <Timer size={18} className="mx-auto mb-2 text-accent-400" />
                  <p className="font-display font-bold text-xl text-white">{sessionResult.holdDuration}s</p>
                  <p className="text-xs text-surface-200">Duration</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5">
                  <Trophy size={18} className="mx-auto mb-2 text-yoga-warm" />
                  <p className="font-display font-bold text-xl text-white">+{sessionResult.pointsEarned}</p>
                  <p className="text-xs text-surface-200">XP Earned</p>
                </div>
              </div>

              {saving && (
                <p className="text-xs text-surface-200 mb-4">Saving your session...</p>
              )}

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={resetPractice}
                  className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-semibold hover:bg-white/10 transition-all flex items-center gap-2"
                >
                  <RotateCcw size={14} />
                  Try Again
                </button>
                <Link
                  to="/poses"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Browse Poses
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar - Pose info */}
        <div className="space-y-4">
          {/* Pose description */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-display font-semibold text-base text-white mb-2 flex items-center gap-2">
              <Info size={16} className="text-primary-400" />
              About This Pose
            </h3>
            <p className="text-sm text-surface-200 leading-relaxed mb-3">{pose.description}</p>
            <div className="flex items-center gap-3 text-xs text-surface-200">
              <span className="px-2 py-1 rounded-full bg-white/5">{pose.difficulty}</span>
              <span className="px-2 py-1 rounded-full bg-white/5">{pose.category}</span>
              <span className="px-2 py-1 rounded-full bg-yoga-warm/10 text-yoga-warm">{pose.points} XP</span>
            </div>
          </div>

          {/* Instructions */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-display font-semibold text-base text-white mb-3">Instructions</h3>
            <ol className="space-y-2">
              {pose.instructions.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-5 h-5 rounded-full bg-primary-500/20 text-primary-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-surface-200">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Benefits */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-display font-semibold text-base text-white mb-3">Benefits</h3>
            <ul className="space-y-2">
              {pose.benefits.map((benefit, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-surface-200">
                  <CheckCircle size={14} className="text-yoga-emerald mt-0.5 flex-shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          {/* Real-time feedback */}
          {practicing && feedback.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <h3 className="font-display font-semibold text-base text-white mb-3 flex items-center gap-2">
                <AlertTriangle size={16} className="text-yoga-warm" />
                Live Feedback
              </h3>
              <ul className="space-y-2">
                {feedback.map((f, i) => (
                  <li key={i} className={`flex items-start gap-2 text-sm ${
                    f.status === 'good' ? 'text-yoga-emerald' : 'text-yoga-warm'
                  }`}>
                    {f.status === 'good' ? <CheckCircle size={14} className="mt-0.5 flex-shrink-0" /> : <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />}
                    <span>{f.message}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ===== Helpers =====

function calculateAngle(a, b, c) {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs(radians * 180 / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return angle;
}

function calculateAccuracy(landmarks, pose) {
  const angles = pose.angles;
  let totalScore = 0;
  let count = 0;
  const jointFeedback = [];

  for (const [jointName, config] of Object.entries(angles)) {
    const [iA, iB, iC] = config.landmarks;
    const a = landmarks[iA];
    const b = landmarks[iB];
    const c = landmarks[iC];

    if (!a || !b || !c) continue;

    const angle = calculateAngle(a, b, c);
    const mid = (config.min + config.max) / 2;
    const range = (config.max - config.min) / 2;
    const deviation = Math.abs(angle - mid);
    const tolerance = range + (pose.tolerance || 15);
    const score = Math.max(0, 100 - (deviation / tolerance) * 100);

    totalScore += score;
    count++;

    const prettyName = jointName.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());

    if (score >= 80) {
      jointFeedback.push({ joint: jointName, status: 'good', message: `${prettyName}: Good! (${Math.round(angle)}°)`, deviation });
    } else {
      const direction = angle < mid ? 'more' : 'less';
      jointFeedback.push({
        joint: jointName,
        status: 'adjust',
        message: `${prettyName}: Adjust ${direction} (${Math.round(angle)}° → ${Math.round(mid)}°)`,
        deviation,
      });
    }
  }

  return {
    accuracy: count > 0 ? totalScore / count : 0,
    jointFeedback,
  };
}

function drawSkeleton(ctx, landmarks, w, h) {
  const connections = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24], [23, 25], [25, 27],
    [24, 26], [26, 28],
  ];

  // Draw connections
  ctx.strokeStyle = 'rgba(91, 124, 249, 0.6)';
  ctx.lineWidth = 3;
  connections.forEach(([i, j]) => {
    const a = landmarks[i];
    const b = landmarks[j];
    if (a && b) {
      ctx.beginPath();
      // Mirror x coords
      ctx.moveTo(w - a.x * w, a.y * h);
      ctx.lineTo(w - b.x * w, b.y * h);
      ctx.stroke();
    }
  });

  // Draw landmarks
  const keyPoints = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
  keyPoints.forEach(i => {
    const p = landmarks[i];
    if (p) {
      ctx.beginPath();
      ctx.arc(w - p.x * w, p.y * h, 5, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.9)';
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
}
