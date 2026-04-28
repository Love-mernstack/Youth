import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Brain, Trophy, Users, Sparkles, Shield } from 'lucide-react';

const features = [
  {
    icon: Camera,
    title: 'Real-Time Pose Detection',
    description: 'MediaPipe AI tracks 33 body landmarks in real-time to guide your practice.',
    color: 'from-primary-500 to-primary-600',
  },
  {
    icon: Brain,
    title: 'Smart Corrections',
    description: 'Instant feedback on joint angles so you perfect every pose safely.',
    color: 'from-accent-500 to-accent-600',
  },
  {
    icon: Trophy,
    title: 'Gamified Progress',
    description: 'Earn XP, unlock badges, and maintain streaks to stay motivated.',
    color: 'from-yoga-warm to-yellow-500',
  },
  {
    icon: Users,
    title: 'For Everyone',
    description: 'Beginner to advanced poses designed for youth wellness programs.',
    color: 'from-yoga-emerald to-green-500',
  },
];

const stats = [
  { value: '6+', label: 'Yoga Poses' },
  { value: '33', label: 'Body Landmarks' },
  { value: '95%+', label: 'Detection Accuracy' },
  { value: '10+', label: 'Achievement Badges' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface-950 relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-primary-500/8 blur-3xl" />
        <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] rounded-full bg-accent-500/6 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-yoga-rose/5 blur-3xl" />
      </div>

      {/* Navigation */}
      <header className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-display font-bold text-lg">
              Y
            </div>
            <span className="font-display font-bold text-xl text-white">YOUTH</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2 rounded-xl text-sm font-medium text-surface-200 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:opacity-90 transition-opacity shadow-lg shadow-primary-500/25"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-20">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-semibold mb-8 animate-fade-in-up">
            <Sparkles size={14} />
            AI-Powered Yoga Practice
          </div>

          {/* Headline */}
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-7xl leading-tight mb-6 animate-fade-in-up delay-100 opacity-0">
            <span className="text-white">Yoga for </span>
            <span className="text-gradient">Optimal Unity</span>
            <br />
            <span className="text-white">& Total </span>
            <span className="text-gradient">Harmony</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-surface-200 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up delay-200 opacity-0">
            Transform your yoga practice with real-time AI pose detection. Get instant feedback, 
            track your progress, and achieve your wellness goals — all from your browser.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300 opacity-0">
            <Link
              to="/register"
              className="group px-8 py-3.5 rounded-2xl text-base font-semibold bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:opacity-90 transition-all shadow-xl shadow-primary-500/25 flex items-center gap-2"
            >
              Start Practicing
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="px-8 py-3.5 rounded-2xl text-base font-semibold text-white border border-white/15 hover:bg-white/5 transition-all"
            >
              I Have an Account
            </Link>
          </div>
        </div>

        {/* Stats row */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in-up delay-400 opacity-0">
          {stats.map((stat, i) => (
            <div key={i} className="glass rounded-2xl p-5 text-center hover:bg-white/8 transition-colors">
              <p className="text-2xl sm:text-3xl font-display font-bold text-gradient">{stat.value}</p>
              <p className="text-sm text-surface-200 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-4">
            Why Choose YOUTH?
          </h2>
          <p className="text-surface-200 max-w-xl mx-auto">
            Powered by Google's MediaPipe, YOUTH brings intelligent yoga coaching to everyone.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <div
              key={i}
              className="group glass rounded-2xl p-6 hover:bg-white/8 transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <f.icon size={22} className="text-white" />
              </div>
              <h3 className="font-display font-semibold text-lg text-white mb-2">{f.title}</h3>
              <p className="text-sm text-surface-200 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-4">
            How It Works
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Choose a Pose', desc: 'Browse our curated collection of yoga poses organized by difficulty level.' },
            { step: '02', title: 'Practice with AI', desc: 'Your camera tracks your body in real-time and provides instant angle corrections.' },
            { step: '03', title: 'Earn & Grow', desc: 'Score points based on accuracy, unlock achievements, and build your streak.' },
          ].map((item, i) => (
            <div key={i} className="relative glass rounded-2xl p-8 text-center group hover:bg-white/8 transition-all">
              <span className="font-display font-black text-6xl text-primary-500/10 absolute top-4 left-6">{item.step}</span>
              <div className="relative z-10 mt-8">
                <h3 className="font-display font-semibold text-xl text-white mb-3">{item.title}</h3>
                <p className="text-sm text-surface-200 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="glass rounded-3xl p-10 sm:p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-accent-500/10" />
          <div className="relative z-10">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mb-4">
              Ready to Transform Your Practice?
            </h2>
            <p className="text-surface-200 mb-8 max-w-lg mx-auto">
              Join YOUTH today and experience AI-powered yoga coaching for free.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl text-base font-semibold bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:opacity-90 transition-opacity shadow-xl shadow-primary-500/25"
            >
              Create Free Account
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-display font-bold text-xs">
              Y
            </div>
            <span className="font-display font-semibold text-sm text-surface-200">YOUTH</span>
          </div>
          <p className="text-xs text-surface-700">
            © 2026 YOUTH — Yoga for Optimal Unity and Total Harmony. Research Project.
          </p>
        </div>
      </footer>
    </div>
  );
}
