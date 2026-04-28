import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import {
  Search, Filter, ArrowRight, Clock, Star, Zap,
  ChevronDown, Dumbbell
} from 'lucide-react';

const difficultyConfig = {
  beginner: { color: 'text-yoga-emerald', bg: 'bg-yoga-emerald/10', border: 'border-yoga-emerald/20', label: 'Beginner' },
  intermediate: { color: 'text-yoga-warm', bg: 'bg-yoga-warm/10', border: 'border-yoga-warm/20', label: 'Intermediate' },
  advanced: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Advanced' },
};

const categoryEmoji = { standing: '🧍', balance: '🌳', floor: '🐍' };

export default function Poses() {
  const [poses, setPoses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    api.get('/poses')
      .then(res => setPoses(res.data.poses || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = poses.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.englishName.toLowerCase().includes(search.toLowerCase());
    const matchDiff = filterDifficulty === 'all' || p.difficulty === filterDifficulty;
    const matchCat = filterCategory === 'all' || p.category === filterCategory;
    return matchSearch && matchDiff && matchCat;
  });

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
          <Dumbbell size={24} className="text-primary-400" />
          Yoga Poses
        </h1>
        <p className="text-surface-200 text-sm">
          Choose a pose to practice. Our AI will guide you through real-time corrections.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-700" />
          <input
            id="pose-search"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search poses..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-surface-700 focus:outline-none focus:border-primary-500/50 text-sm transition-all"
          />
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <select
              id="filter-difficulty"
              value={filterDifficulty}
              onChange={e => setFilterDifficulty(e.target.value)}
              className="appearance-none px-4 py-2.5 pr-8 rounded-xl bg-white/5 border border-white/10 text-white text-sm cursor-pointer focus:outline-none focus:border-primary-500/50 transition-all"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-surface-700 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              id="filter-category"
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="appearance-none px-4 py-2.5 pr-8 rounded-xl bg-white/5 border border-white/10 text-white text-sm cursor-pointer focus:outline-none focus:border-primary-500/50 transition-all"
            >
              <option value="all">All Types</option>
              <option value="standing">Standing</option>
              <option value="balance">Balance</option>
              <option value="floor">Floor</option>
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-surface-700 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Poses grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-3xl mb-3">🔍</p>
          <p className="text-surface-200">No poses match your filters</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((pose, i) => {
            const diff = difficultyConfig[pose.difficulty] || difficultyConfig.beginner;
            return (
              <Link
                key={pose.id}
                to={`/practice/${pose.id}`}
                className="group glass rounded-2xl overflow-hidden hover:bg-white/8 transition-all duration-300 hover:-translate-y-1"
              >
                {/* Pose visual header */}
                <div className="relative h-40 bg-gradient-to-br from-primary-500/10 via-accent-500/5 to-transparent flex items-center justify-center overflow-hidden">
                  <span className="text-7xl opacity-60 group-hover:scale-110 transition-transform duration-300">
                    {categoryEmoji[pose.category] || '🧘'}
                  </span>
                  {/* Difficulty badge */}
                  <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold ${diff.bg} ${diff.color} border ${diff.border}`}>
                    {diff.label}
                  </span>
                  {/* Points badge */}
                  <span className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-yoga-warm/10 text-yoga-warm text-xs font-semibold">
                    <Zap size={11} />
                    {pose.points} XP
                  </span>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-display font-semibold text-lg text-white mb-0.5 group-hover:text-primary-400 transition-colors">
                    {pose.englishName}
                  </h3>
                  <p className="text-xs text-accent-400 font-medium mb-2">{pose.name}</p>
                  <p className="text-sm text-surface-200 leading-relaxed line-clamp-2 mb-4">
                    {pose.description}
                  </p>

                  {/* Meta */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-surface-200">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {pose.duration}s
                      </span>
                      <span className="flex items-center gap-1">
                        <Star size={12} />
                        {pose.category}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-primary-400 font-medium group-hover:gap-2 transition-all">
                      Practice <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
