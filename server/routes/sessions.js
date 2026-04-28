const express = require('express');
const Session = require('../models/Session');
const User = require('../models/User');
const { badges } = require('../data/poses');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Helper: check if two dates are consecutive days
const isConsecutiveDay = (date1, date2) => {
  const d1 = new Date(date1); d1.setHours(0, 0, 0, 0);
  const d2 = new Date(date2); d2.setHours(0, 0, 0, 0);
  const diff = Math.abs(d2 - d1) / (1000 * 60 * 60 * 24);
  return diff === 1;
};

const isSameDay = (date1, date2) => {
  const d1 = new Date(date1); d1.setHours(0, 0, 0, 0);
  const d2 = new Date(date2); d2.setHours(0, 0, 0, 0);
  return d1.getTime() === d2.getTime();
};

// Helper: calculate user level from points
const calculateLevel = (points) => Math.floor(points / 100) + 1;

/**
 * POST /api/sessions
 * Save a completed practice session
 */
router.post('/', protect, async (req, res) => {
  try {
    const { duration, posesAttempted } = req.body;

    // Calculate totals
    const totalPointsEarned = posesAttempted.reduce((sum, p) => sum + (p.pointsEarned || 0), 0);
    const averageAccuracy = posesAttempted.length > 0
      ? posesAttempted.reduce((sum, p) => sum + p.accuracy, 0) / posesAttempted.length
      : 0;

    // Create session
    const session = await Session.create({
      user: req.user._id,
      duration,
      posesAttempted,
      totalPointsEarned,
      averageAccuracy
    });

    // Update user stats
    const user = await User.findById(req.user._id);
    user.totalPoints += totalPointsEarned;
    user.level = calculateLevel(user.totalPoints);

    // Update streak
    const now = new Date();
    if (user.lastPracticeDate) {
      if (isConsecutiveDay(user.lastPracticeDate, now)) {
        user.currentStreak += 1;
      } else if (!isSameDay(user.lastPracticeDate, now)) {
        user.currentStreak = 1;
      }
    } else {
      user.currentStreak = 1;
    }

    if (user.currentStreak > user.longestStreak) {
      user.longestStreak = user.currentStreak;
    }
    user.lastPracticeDate = now;

    // Check for new badges
    const sessionsCount = await Session.countDocuments({ user: req.user._id });
    const allSessions = await Session.find({ user: req.user._id });
    const uniquePoses = new Set();
    let maxAccuracy = 0;
    allSessions.forEach(s => {
      s.posesAttempted.forEach(p => {
        uniquePoses.add(p.poseId);
        if (p.accuracy > maxAccuracy) maxAccuracy = p.accuracy;
      });
    });

    const stats = {
      totalPoints: user.totalPoints,
      streak: user.currentStreak,
      posesCompleted: posesAttempted.length,
      uniquePoses: uniquePoses.size,
      maxAccuracy,
      sessionsCompleted: sessionsCount
    };

    const earnedBadgeIds = user.badges.map(b => b.name);
    const newBadges = [];
    badges.forEach(badge => {
      if (earnedBadgeIds.includes(badge.name)) return;
      let earned = false;
      if (badge.id === 'first_pose' && stats.posesCompleted >= 1) earned = true;
      if (badge.id === 'streak_3' && stats.streak >= 3) earned = true;
      if (badge.id === 'streak_7' && stats.streak >= 7) earned = true;
      if (badge.id === 'streak_30' && stats.streak >= 30) earned = true;
      if (badge.id === 'points_100' && stats.totalPoints >= 100) earned = true;
      if (badge.id === 'points_500' && stats.totalPoints >= 500) earned = true;
      if (badge.id === 'all_poses' && stats.uniquePoses >= 6) earned = true;
      if (badge.id === 'perfect_pose' && stats.maxAccuracy >= 95) earned = true;
      if (badge.id === 'five_sessions' && stats.sessionsCompleted >= 5) earned = true;
      if (badge.id === 'ten_sessions' && stats.sessionsCompleted >= 10) earned = true;
      if (earned) {
        newBadges.push({ name: badge.name, icon: badge.icon });
        user.badges.push({ name: badge.name, icon: badge.icon });
      }
    });

    await user.save();

    res.status(201).json({
      success: true,
      session,
      updatedStats: {
        totalPoints: user.totalPoints,
        currentStreak: user.currentStreak,
        level: user.level,
        newBadges
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/sessions
 * Get all sessions for current user
 */
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, count: sessions.length, sessions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/sessions/stats
 * Get aggregated stats for current user
 */
router.get('/stats', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user._id });
    const user = await User.findById(req.user._id);

    const totalSessions = sessions.length;
    const totalDuration = sessions.reduce((sum, s) => sum + s.duration, 0);
    const totalPosesAttempted = sessions.reduce((sum, s) => sum + s.posesAttempted.length, 0);
    const overallAccuracy = totalSessions > 0
      ? sessions.reduce((sum, s) => sum + s.averageAccuracy, 0) / totalSessions
      : 0;

    // Per-pose breakdown
    const poseStats = {};
    sessions.forEach(s => {
      s.posesAttempted.forEach(p => {
        if (!poseStats[p.poseId]) {
          poseStats[p.poseId] = { name: p.poseName, attempts: 0, totalAccuracy: 0, bestAccuracy: 0 };
        }
        poseStats[p.poseId].attempts += 1;
        poseStats[p.poseId].totalAccuracy += p.accuracy;
        if (p.accuracy > poseStats[p.poseId].bestAccuracy) {
          poseStats[p.poseId].bestAccuracy = p.accuracy;
        }
      });
    });

    Object.values(poseStats).forEach(ps => {
      ps.averageAccuracy = ps.totalAccuracy / ps.attempts;
      delete ps.totalAccuracy;
    });

    res.json({
      success: true,
      stats: {
        totalSessions,
        totalDuration,
        totalPosesAttempted,
        overallAccuracy: Math.round(overallAccuracy * 100) / 100,
        totalPoints: user.totalPoints,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        level: user.level,
        badges: user.badges,
        poseStats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
