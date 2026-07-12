'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Calendar, User, Clock, ArrowRight, Sparkles } from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  snippet: string;
  glow: string;
}

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const posts: BlogPost[] = [
    {
      id: 'post-1',
      title: 'Synchronizing Asset Telemetry with SQLite Cache',
      category: 'Engineering',
      author: 'Alex Rivera',
      date: 'July 10, 2026',
      readTime: '6 min read',
      snippet: 'Deep dive into offline-first synchronizations. How to keep client-side Zustand store operations intact during connection failures.',
      glow: 'rgba(59, 130, 246, 0.35)'
    },
    {
      id: 'post-2',
      title: 'Predictive Calibration Models in Industrial Operations',
      category: 'AI Research',
      author: 'Dr. Evelyn Vance',
      date: 'June 28, 2026',
      readTime: '8 min read',
      snippet: 'Exploring how machine wear indices, purchase logs, and status transitions allow forecasting calibration schedules with over 90% precision.',
      glow: 'rgba(16, 185, 129, 0.35)'
    },
    {
      id: 'post-3',
      title: 'Implementing ISO 27001 Cryptography in Express Servers',
      category: 'Security',
      author: 'John Admin',
      date: 'May 14, 2026',
      readTime: '5 min read',
      snippet: 'Practical walkthrough implementing JWT security controllers, refresh token rotations, and OTP 2FA guards for critical enterprise assets.',
      glow: 'rgba(236, 72, 153, 0.35)'
    }
  ];

  // Filter posts
  const filteredPosts = posts.filter((p) => {
    const matchesCat = activeCategory === 'all' || p.category === activeCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.snippet.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-12 relative z-10">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block">Operational Dispatch</span>
        <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider digital-font">
          Diagnostics & Dev Blog
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Keep updated with active firmware changes, security protocols, and operational workflows reviews.
        </p>

        {/* AI Search Filter */}
        <div className="relative max-w-md mx-auto mt-4">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search diagnostics logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-white/5 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPosts.map((post) => (
          <motion.div
            key={post.id}
            className="glass-panel border border-white/5 hover:border-blue-500/25 p-6 rounded-2xl relative overflow-hidden group flex flex-col justify-between transition-all duration-300"
            whileHover={{ y: -5 }}
          >
            {/* Corner glowing blur */}
            <div 
              className="absolute -top-10 -right-10 w-24 h-24 blur-2xl rounded-full pointer-events-none transition-all group-hover:scale-125"
              style={{ backgroundColor: post.glow }}
            />

            <div className="space-y-4">
              <div className="flex justify-between items-center text-[9px] text-slate-500 font-extrabold uppercase">
                <span className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-blue-400">
                  {post.category}
                </span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span>{post.readTime}</span>
                </span>
              </div>

              <h3 className="text-xs font-black text-white uppercase tracking-wider leading-relaxed digital-font group-hover:text-blue-400 transition-colors">
                {post.title}
              </h3>

              <p className="text-slate-400 text-[10px] leading-relaxed">
                {post.snippet}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-white/5 flex justify-between items-center text-[9px] text-slate-500 font-bold uppercase">
              <div className="flex items-center space-x-2">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>{post.author}</span>
              </div>
              <span className="flex items-center space-x-1">
                <Calendar className="w-3 h-3" />
                <span>{post.date}</span>
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
