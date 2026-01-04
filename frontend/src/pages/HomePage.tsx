import React from 'react';
import { Link } from '@tanstack/react-router';
import {
  Sparkles,
  BookOpen,
  TrendingUp,
  ArrowRight,
  Users,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const HomePage: React.FC = () => {

    const {isAuthenticated}=useAuth();
  return (
    <div className="bg-slate-950 text-slate-100">

      {/* ================= HERO ================= */}
      <section className="relative pt-24 pb-24 overflow-hidden">
        {/* glow */}
        <div className="absolute inset-0 -z-10 flex justify-center items-center">
          <div className="w-[700px] h-[700px] bg-blue-600/20 blur-[140px] rounded-full" />
        </div>

        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-8
            rounded-full border border-blue-500/20 bg-blue-500/10">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-blue-400 font-medium">
              Welcome to BookRecommender
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            Discover Your Next <br className="hidden sm:block" />
            Favorite Book
          </h1>

          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10">
            AI-powered book recommendations tailored to your taste.
            Read smarter. Discover faster.
          </p>

          <div className="flex justify-center gap-4">
            <Link
              to="/browse"
              className="px-7 py-3 rounded-lg bg-blue-600 hover:bg-blue-500
                shadow-lg shadow-blue-600/30 transition hover:-translate-y-0.5"
            >
              Browse Books <ArrowRight className="inline w-4 h-4 ml-1" />
            </Link>


            {!isAuthenticated && (
                 <Link
              to="/register"
              className="px-7 py-3 rounded-lg border border-slate-700
                hover:bg-slate-900 transition"
            >
              Sign Up Free <ArrowRight className="inline w-4 h-4 ml-1" />
            </Link>)}
            
            
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="py-24 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-8 text-center">
          {[
            { icon: BookOpen, label: '10,000+ Books', desc: 'Curated library' },
            { icon: Users, label: '50,000+ Readers', desc: 'Active community' },
            { icon: Zap, label: 'AI Powered', desc: 'Smart matching' },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={i}
                className="rounded-xl border border-slate-800 bg-slate-900/40
                  p-8 hover:-translate-y-1 transition"
              >
                <Icon className="w-10 h-10 text-blue-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-1">{s.label}</h3>
                <p className="text-slate-400 text-sm">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Why BookRecommender?
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Built for readers who want precision, not noise.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Sparkles,
                title: 'Smart Recommendations',
                desc: 'Our ML engine learns from your feedback to refine every suggestion.',
              },
              {
                icon: BookOpen,
                title: 'Huge Collection',
                desc: 'Books across all genres, from classics to bestsellers.',
              },
              {
                icon: TrendingUp,
                title: 'Trending Now',
                desc: 'Discover what readers love today.',
              },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="rounded-xl border border-slate-800 bg-slate-900/40 p-8"
                >
                  <div className="w-14 h-14 rounded-xl bg-blue-600/20
                    flex items-center justify-center mb-6">
                    <Icon className="w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-24 border-t border-slate-800">
        <div className="max-w-3xl mx-auto px-6 text-center relative">
          <div className="absolute inset-0 -z-10 bg-blue-600/25 blur-3xl rounded-full" />

          <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 p-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Find Your Next Read?
            </h2>
            <p className="text-blue-100 mb-8">
              Join thousands of readers and get recommendations made just for you.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-7 py-3
                bg-white text-blue-600 rounded-lg font-semibold"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
