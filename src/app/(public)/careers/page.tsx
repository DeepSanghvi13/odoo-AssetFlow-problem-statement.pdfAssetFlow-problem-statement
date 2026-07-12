'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, DollarSign, ArrowRight, ShieldCheck, Heart, Terminal } from 'lucide-react';
import confetti from 'canvas-confetti';

interface JobListing {
  id: string;
  title: string;
  department: string;
  location: string;
  salary: string;
}

export default function CareersPage() {
  const jobs: JobListing[] = [
    { id: 'job-1', title: 'Holographic Visual Designer', department: 'Product Design', location: 'San Francisco, CA / Remote', salary: '$130k - $160k' },
    { id: 'job-2', title: 'Full Stack Node.js & Prisma Dev', department: 'Core Grid Systems', location: 'Mumbai, IN / Hybrid', salary: '₹18L - ₹26L' },
    { id: 'job-3', title: 'ISO 27001 Security Auditor', department: 'Enterprise Protocols', location: 'Berlin, DE / Onsite', salary: '€85k - €105k' }
  ];

  const handleApply = (title: string) => {
    alert(`Application protocol initiated for: ${title}. Check secure telemetry logs.`);
    confetti({ particleCount: 30, spread: 45, colors: ['#3b82f6'] });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-12 relative z-10">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block">Join our Sector</span>
        <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider digital-font">
          Construct the Future HUD
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          We are seeking expert software engineers, interactive designers, and systems architects to help build the next generation of asset diagnostics.
        </p>
      </div>

      {/* Grid: Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Terminal, title: 'Futuristic Hardware', desc: 'Work on Apple Vision Pro, IoT scanners, and localized sensor servers.' },
          { icon: ShieldCheck, title: 'ISO 27001 Trust', desc: 'Security-first engineering protocols prioritizing data safety.' },
          { icon: Heart, title: 'Health Grid Coverage', desc: 'Comprehensive medical protection, fitness allocations, and hybrid work parameters.' }
        ].map((ben, bIdx) => {
          const Icon = ben.icon;
          return (
            <div key={bIdx} className="p-5 bg-white/3 border border-white/5 rounded-xl">
              <Icon className="w-5 h-5 text-blue-400 mb-3" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider digital-font">{ben.title}</h4>
              <p className="text-slate-500 text-[10px] leading-relaxed mt-1">{ben.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Job Openings */}
      <div className="space-y-6">
        <h2 className="text-lg font-black text-white uppercase tracking-wider digital-font border-b border-white/5 pb-3">
          Open Diagnostic Nodes
        </h2>

        <div className="space-y-4">
          {jobs.map((job) => (
            <motion.div
              key={job.id}
              className="glass-panel border border-white/5 hover:border-blue-500/25 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 group transition-all duration-300"
            >
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider digital-font">{job.title}</h3>
                <div className="flex flex-wrap gap-4 text-[9px] text-slate-500 font-semibold uppercase">
                  <span className="flex items-center space-x-1">
                    <Briefcase className="w-3 h-3 text-slate-500" />
                    <span>{job.department}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span>{job.location}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <DollarSign className="w-3 h-3 text-slate-500" />
                    <span>{job.salary}</span>
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleApply(job.title)}
                className="px-4 py-2 bg-slate-900 border border-white/10 hover:border-blue-500/35 text-slate-300 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center space-x-1.5"
              >
                <span>Initiate Application</span>
                <ArrowRight className="w-3 h-3 transition group-hover:translate-x-1" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
}
