import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import {
  Trophy, Flame, Star, Target, Clock, TrendingUp,
  ArrowRight, Dumbbell, Calendar, Award, Sparkles
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [poses, setPoses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/sessions/stats').catch(() => ({ data: { stats: null } })),
      api.get('/poses')
    ]).then(([statsRes, posesRes]) => {
      setStats(statsRes.data.stats);
      setPoses(posesRes.data.poses || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-primary-500/30 border-t-primary-500 animate-spin" />
      </div>
    );
  }

  const greeting = getGreeting();

  const quickStats = [
    {
      label: 'Total XP',
      value: user?.totalPoints || 0,
      icon: Trophy,
      color: 'from-yoga-warm to-yellow-500',
      bg: 'bg-yoga-warm/10',
      text: 'text-yoga-warm',
    },
    {
      label: 'Current Streak',
      value: `${user?.currentStreak || 0} days`,
      icon: Flame,
      color: 'from-red-500 to-orange-500',
      bg: 'bg-red-500/10',
      text: 'text-red-400',
    },
    {
      label: 'Level',
      value: user?.level || 1,
      icon: Star,
      color: 'from-accent-500 to-purple-500',
      bg: 'bg-accent-500/10',
      text: 'text-accent-400',
    },
    {
      label: 'Avg Accuracy',
      value: stats?.overallAccuracy ? `${Math.round(stats.overallAccuracy)}%` : '—',
      icon: Target,
      color: 'from-yoga-emerald to-green-500',
      bg: 'bg-yoga-emerald/10',
      text: 'text-yoga-emerald',
    },
  ];

  const sessionStats = [
    { label: 'Total Sessions', value: stats?.totalSessions || 0, icon: Calendar },
    { label: 'Total Practice Time', value: formatDuration(stats?.totalDuration || 0), icon: Clock },
    { label: 'Poses Attempted', value: stats?.totalPosesAttempted || 0, icon: Dumbbell },
    { label: 'Badges Earned', value: user?.badges?.length || 0, icon: Award },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mb-1">
          {greeting}, {user?.name?.split(' ')[0]} 🧘
        </h1>
        <p className="text-surface-200 text-sm">
          {user?.currentStreak > 0
            ? `You're on a ${user.currentStreak}-day streak! Keep it going.`
            : "Start your practice today and build your streak!"
          }
        </p>
      </div>

      {/* Quick stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {quickStats.map((s, i) => (
          <div
            key={i}
            className="glass rounded-2xl p-5 group hover:bg-white/8 transition-all duration-300 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <s.icon size={18} className="text-white" />
              </div>
            </div>
            <p className="font-display font-bold text-2xl text-white">{s.value}</p>
            <p className="text-xs text-surface-200 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick practice */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
                <Sparkles size={18} className="text-yoga-warm" />
                Quick Practice
              </h2>
              <Link
                to="/poses"
                className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors"
              >
                View All <ArrowRight size={12} />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {poses.slice(0, 4).map(pose => (
                <Link
                  key={pose.id}
                  to={`/practice/${pose.id}`}
                  className="group flex items-center gap-4 p-4 rounded-xl bg-white/3 border border-white/5 hover:bg-white/8 hover:border-primary-500/20 transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center text-2xl flex-shrink-0">
                    {getPoseEmoji(pose.category)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-white truncate">{pose.englishName}</p>
                    <p className="text-xs text-surface-200">{pose.name} · {pose.difficulty}</p>
                  </div>
                  <ArrowRight size={14} className="text-surface-700 group-hover:text-primary-400 transition-colors flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          {/* Session stats */}
          <div className="glass rounded-2xl p-6">
            <h2 className="font-display font-semibold text-lg text-white mb-5 flex items-center gap-2">
              <TrendingUp size={18} className="text-yoga-emerald" />
              Your Progress
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {sessionStats.map((s, i) => (
                <div key={i} className="p-4 rounded-xl bg-white/3 border border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <s.icon size={14} className="text-surface-200" />
                    <p className="text-xs text-surface-200">{s.label}</p>
                  </div>
                  <p className="font-display font-bold text-xl text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Level progress */}
          <div className="glass rounded-2xl p-6">
            <h2 className="font-display font-semibold text-lg text-white mb-4">Level Progress</h2>
            <div className="text-center mb-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center mb-3">
                <span className="font-display font-black text-2xl text-white">{user?.level || 1}</span>
              </div>
              <p className="text-sm text-surface-200">Level {user?.level || 1}</p>
            </div>
            <div className="mb-2">
              <div className="flex justify-between text-xs text-surface-200 mb-1">
                <span>{(user?.totalPoints || 0) % 100} / 100 XP</span>
                <span>Next Level</span>
              </div>
              <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-500"
                  style={{ width: `${(user?.totalPoints || 0) % 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Badges */}
          <div className="glass rounded-2xl p-6">
            <h2 className="font-display font-semibold text-lg text-white mb-4 flex items-center gap-2">
              <Award size={18} className="text-yoga-warm" />
              Badges
            </h2>
            {user?.badges?.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {user.badges.map((badge, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/3 hover:bg-white/8 transition-colors"
                    title={badge.name}
                  >
                    <span className="text-2xl">{badge.icon}</span>
                    <span className="text-[10px] text-surface-200 text-center leading-tight truncate w-full">{badge.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-3xl mb-2">🏅</p>
                <p className="text-sm text-surface-200">No badges yet</p>
                <p className="text-xs text-surface-700 mt-1">Start practicing to earn your first badge!</p>
              </div>
            )}
          </div>

          {/* Streak */}
          <div className="glass rounded-2xl p-6">
            <h2 className="font-display font-semibold text-lg text-white mb-3 flex items-center gap-2">
              <Flame size={18} className="text-red-400" />
              Streak
            </h2>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="font-display font-bold text-3xl text-white">{user?.currentStreak || 0}</p>
                <p className="text-xs text-surface-200">Current</p>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="text-center">
                <p className="font-display font-bold text-3xl text-white">{user?.longestStreak || 0}</p>
                <p className="text-xs text-surface-200">Best</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function formatDuration(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function getPoseEmoji(category) {
  const map = { standing: '🧍', balance: '🌳', floor: '🐍' };
  return map[category] || '🧘';
}
