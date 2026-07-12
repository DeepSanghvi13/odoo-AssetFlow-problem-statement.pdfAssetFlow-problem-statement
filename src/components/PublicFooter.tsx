'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Send, Terminal, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

const Github = (props: any) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const Twitter = (props: any) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const Linkedin = (props: any) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);


export default function PublicFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
    confetti({ particleCount: 30, spread: 45, colors: ['#10b981'] });
  };

  return (
    <footer className="w-full bg-slate-950/40 border-t border-white/5 py-12 px-6 backdrop-blur-xl relative overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-500/5 blur-3xl rounded-full pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-emerald-500/5 blur-3xl rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 text-xs relative z-10">
        
        {/* Brand identity column */}
        <div className="lg:col-span-2 space-y-4">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center font-black text-white text-[10px]">
              AF
            </div>
            <div>
              <span className="text-xs font-black text-white uppercase tracking-widest digital-font">AssetFlow AI</span>
              <span className="text-[8px] text-slate-500 font-extrabold uppercase tracking-wider block">Diagnostics OS</span>
            </div>
          </Link>
          
          <p className="text-slate-400 max-w-sm leading-relaxed">
            The next-generation enterprise digital twin platform synchronizing physical hardware profiles, maintenance telemetry, and shared space schedules in real-time.
          </p>

          <div className="flex space-x-3.5 pt-2">
            {[
              { icon: Github, href: 'https://github.' },
              { icon: Twitter, href: 'https://twitter.' },
              { icon: Linkedin, href: 'https://linkedin.' }
            ].map((soc, sIdx) => {
              const Icon = soc.icon;
              return (
                <Link
                  key={sIdx}
                  href={soc.href}
                  className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-blue-500/20 text-slate-400 hover:text-white rounded-lg transition"
                >
                  <Icon className="w-4 h-4" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Links: Products */}
        <div className="space-y-3.5">
          <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Platform</h4>
          <ul className="space-y-2">
            {[
              { label: 'Asset Passports', href: '/features' },
              { label: 'Resource Scheduler', href: '/features' },
              { label: 'Kanban Repairs', href: '/features' },
              { label: 'Universal Search', href: '/features' }
            ].map((link, idx) => (
              <li key={idx}>
                <Link href={link.href} className="text-slate-400 hover:text-white transition">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Links: Resources */}
        <div className="space-y-3.5">
          <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Resources</h4>
          <ul className="space-y-2">
            {[
              { label: 'Documentation', href: '/docs' },
              { label: 'Developer API', href: '/docs' },
              { label: 'Engineering Blog', href: '/blog' },
              { label: 'Join Careers', href: '/careers' }
            ].map((link, idx) => (
              <li key={idx}>
                <Link href={link.href} className="text-slate-400 hover:text-white transition">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter Subscription Column */}
        <div className="space-y-3.5">
          <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Diagnostics Dispatch</h4>
          <p className="text-slate-400 leading-relaxed">
            Get weekly diagnostics updates and firmware release notes.
          </p>

          {!subscribed ? (
            <form onSubmit={handleSubscribe} className="flex space-x-1">
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50 transition"
              />
              <button
                type="submit"
                className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div className="p-2 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-lg flex items-center space-x-1.5 animate-pulse">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Subscription authorized</span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-white/5 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 space-y-3 md:space-y-0">
        <span>© 2026 AssetFlow AI Operating System. All rights reserved.</span>
        <div className="flex space-x-4">
          <Link href="/docs" className="hover:text-slate-300">Privacy Protocols</Link>
          <span>•</span>
          <Link href="/docs" className="hover:text-slate-300">Terms of Registry</Link>
          <span>•</span>
          <Link href="/docs" className="hover:text-slate-300">ISO 27001 Security</Link>
        </div>
      </div>
    </footer>
  );
}
