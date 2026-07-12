'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, Video, Sparkles, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BookDemoPage() {
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [booked, setBooked] = useState(false);

  const times = ['09:00 AM', '11:30 AM', '02:00 PM', '04:30 PM'];
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  });

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime || !name || !email) return;
    setBooked(true);
    confetti({ particleCount: 100, spread: 80, colors: ['#3b82f6', '#10b981'] });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-12 relative z-10">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block">HUD Demonstrations</span>
        <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider digital-font">
          Schedule Operational Sweep
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Book a 15-minute video presentation to evaluate the platform in real-time.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!booked ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 glass-panel border border-white/5 p-6 rounded-2xl"
          >
            {/* Step 1: Calendar & Slots */}
            <div className="space-y-6">
              <span className="text-[8px] text-slate-500 font-extrabold uppercase tracking-widest block border-b border-white/5 pb-2">
                1. Select Time Coordinate
              </span>

              {/* Date slider */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Available Dates</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {dates.map((d, dIdx) => {
                    const active = selectedDate === d.getDate();
                    return (
                      <button
                        key={dIdx}
                        type="button"
                        onClick={() => setSelectedDate(d.getDate())}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          active 
                            ? 'bg-blue-600/10 border-blue-500 text-blue-400 shadow-md' 
                            : 'bg-slate-900 border-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="text-[9px] uppercase font-bold block">{d.toLocaleString('en-US', { weekday: 'short' })}</span>
                        <span className="text-sm font-black digital-font block mt-1">{d.getDate()}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Time Coordinates</label>
                  <div className="grid grid-cols-2 gap-2">
                    {times.map((t, tIdx) => {
                      const active = selectedTime === t;
                      return (
                        <button
                          key={tIdx}
                          type="button"
                          onClick={() => setSelectedTime(t)}
                          className={`p-2 border rounded-xl text-center text-xs font-semibold transition ${
                            active 
                              ? 'bg-blue-600/10 border-blue-500 text-blue-400' 
                              : 'bg-slate-900 border-white/5 text-slate-400 hover:text-white'
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Form */}
            <form onSubmit={handleBook} className="space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="text-[8px] text-slate-500 font-extrabold uppercase tracking-widest block border-b border-white/5 pb-2">
                  2. Operator Profile
                </span>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Miller"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Enterprise Email</label>
                  <input
                    type="email"
                    required
                    placeholder="miller@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 space-y-2">
                <div className="flex items-center space-x-2 text-[9px] text-slate-500 font-bold uppercase">
                  <Video className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>Interactive demonstration via Google Meet</span>
                </div>
                <button
                  type="submit"
                  disabled={!selectedDate || !selectedTime}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest rounded-xl transition shadow-[0_0_20px_rgba(59,130,246,0.25)]"
                >
                  Schedule Demo Slot
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto glass-panel border border-emerald-500/30 p-8 rounded-2xl text-center space-y-4"
          >
            <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6 animate-pulse" />
            </div>
            <span className="text-[9px] text-emerald-400 font-black uppercase tracking-widest block">Authorization Success</span>
            <h2 className="text-lg font-black text-white uppercase digital-font">Demo Slot Secured</h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              Operator <span className="text-white font-bold">{name}</span>, a secure invitation link has been dispatched to <span className="text-white font-bold">{email}</span>.
            </p>
            <button
              onClick={() => setBooked(false)}
              className="px-4 py-2 bg-slate-900 border border-white/10 text-slate-300 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition"
            >
              Reset Schedule
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
