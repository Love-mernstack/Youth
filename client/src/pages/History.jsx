import { useState, useEffect } from 'react';
import api from '../utils/api';
import {
  Clock, Calendar, Target, Trophy, Dumbbell,
  ChevronDown, ChevronUp, TrendingUp
} from 'lucide-react';

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/sessions'),
      api.get('/sessions/stats')
    ]).then(([sessionsRes, statsRes]) => {
      setSessions(sessionsRes.data.sessions || []);
      setStats(statsRes.data.stats || null);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-primary-500/30 border-t-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mb-2 flex items-center gap-2">
          <Clock size={24} className="text-primary-400" />
          Practice History
        </h1>
        <p className="text-surface-200 text-sm">
          Review your past sessions and track your improvement over time.
        </p>
      </div>

      {/* Overview stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Total Sessions', value: stats.totalSessions, icon: Calendar, color: 'text-primary-400' },
            { label: 'Total Time', value: formatDuration(stats.totalDuration), icon: Clock, color: 'text-accent-400' },
            { label: 'Poses Attempted', value: stats.totalPosesAttempted, icon: Dumbbell, color: 'text-yoga-sky' },
            { label: 'Avg Accuracy', value: `${Math.round(stats.overallAccuracy)}%`, icon: Target, color: 'text-yoga-emerald' },
            { label: 'Total XP', value: stats.totalPoints, icon: Trophy, color: 'text-yoga-warm' },
          ].map((s, i) => (
            <div key={i} className="glass rounded-2xl p-4 hover:bg-white/8 transition-colors">
              <s.icon size={16} className={`${s.color} mb-2`} />
              <p className="font-display font-bold text-xl text-white">{s.value}</p>
              <p className="text-xs text-surface-200">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Per-pose breakdown */}
      {stats?.poseStats && Object.keys(stats.poseStats).length > 0 && (
        <div className="glass rounded-2xl p-6 mb-8">
          <h2 className="font-display font-semibold text-lg text-white mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-yoga-emerald" />
            Pose Performance
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(stats.poseStats).map(([id, ps]) => (
              <div key={id} className="p-4 rounded-xl bg-white/3 border border-white/5">
                <p className="font-medium text-sm text-white mb-2">{ps.name}</p>
                <div className="flex items-center justify-between text-xs text-surface-200">
                  <span>{ps.attempts} attempts</span>
                  <span>Best: {Math.round(ps.bestAccuracy)}%</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
                    style={{ width: `${Math.round(ps.averageAccuracy)}%` }}
                  />
                </div>
                <p className="text-[10px] text-surface-700 mt-1">Avg: {Math.round(ps.averageAccuracy)}%</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sessions list */}
      {sessions.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-4xl mb-4">📋</p>
          <h3 className="font-display font-semibold text-lg text-white mb-2">No Sessions Yet</h3>
          <p className="text-sm text-surface-200">Complete a practice session to see your history here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="font-display font-semibold text-lg text-white mb-2">Recent Sessions</h2>
          {sessions.map((session) => (
            <div key={session._id} className="glass rounded-2xl overflow-hidden transition-all hover:bg-white/5">
              <button
                onClick={() => setExpanded(expanded === session._id ? null : session._id)}
                className="w-full p-5 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
                    <Dumbbell size={18} className="text-primary-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {session.posesAttempted?.length || 0} pose{session.posesAttempted?.length !== 1 ? 's' : ''} practiced
                    </p>
                    <p className="text-xs text-surface-200">
                      {new Date(session.completedAt || session.createdAt).toLocaleDateString('en-US', {
                        weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="hidden sm:flex items-center gap-4 text-xs text-surface-200">
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {formatDuration(session.duration)}
                    </span>
                    <span className={`flex items-center gap-1 font-semibold ${
                      session.averageAccuracy >= 80 ? 'text-yoga-emerald' :
                      session.averageAccuracy >= 50 ? 'text-yoga-warm' : 'text-red-400'
                    }`}>
                      <Target size={12} />
                      {Math.round(session.averageAccuracy)}%
                    </span>
                    <span className="flex items-center gap-1 text-yoga-warm font-semibold">
                      <Trophy size={12} />
                      +{session.totalPointsEarned}
                    </span>
                  </div>
                  {expanded === session._id
                    ? <ChevronUp size={16} className="text-surface-200" />
                    : <ChevronDown size={16} className="text-surface-200" />
                  }
                </div>
              </button>

              {/* Expanded details */}
              {expanded === session._id && (
                <div className="px-5 pb-5 border-t border-white/5 pt-4">
                  <div className="flex items-center gap-4 mb-4 sm:hidden text-xs text-surface-200">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {formatDuration(session.duration)}
                    </span>
                    <span className={`font-semibold ${session.averageAccuracy >= 80 ? 'text-yoga-emerald' : 'text-yoga-warm'}`}>
                      <Target size={12} className="inline mr-1" />{Math.round(session.averageAccuracy)}%
                    </span>
                    <span className="text-yoga-warm font-semibold">
                      <Trophy size={12} className="inline mr-1" />+{session.totalPointsEarned}
                    </span>
                  </div>
                  {session.posesAttempted?.map((p, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/3 last:border-0">
                      <div>
                        <p className="text-sm text-white font-medium">{p.poseName}</p>
                        <p className="text-xs text-surface-200">Hold: {p.holdDuration}s</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className={`font-semibold ${p.accuracy >= 80 ? 'text-yoga-emerald' : p.accuracy >= 50 ? 'text-yoga-warm' : 'text-red-400'}`}>
                          {Math.round(p.accuracy)}%
                        </span>
                        <span className="text-yoga-warm font-semibold">+{p.pointsEarned} XP</span>
                      </div>
                    </div>
                  ))}
                  {session.posesAttempted?.[0]?.feedback?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/5">
                      <p className="text-xs text-surface-200 font-medium mb-2">Feedback:</p>
                      {session.posesAttempted[0].feedback.map((f, i) => (
                        <p key={i} className="text-xs text-surface-200 mb-1">• {f.joint}: {f.message}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDuration(seconds) {
  if (!seconds) return '0s';
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return s ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}
