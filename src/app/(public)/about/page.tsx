'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Target, Heart, Award, ArrowUpRight } from 'lucide-react';

interface TimelineEvent {
  year: string;
  title: string;
  desc: string;
}

export default function AboutPage() {
  const timeline: TimelineEvent[] = [
    { year: '2024', title: 'OS Kernel Conceived', desc: 'First prototype of active holding asset tracking nodes launched.' },
    { year: '2025', title: 'JARVIS AI Engine Integration', desc: 'Predictive maintenance algorithm reaches 90% calibration precision.' },
    { year: '2026', title: 'Monorepo Full-Stack Launch', desc: 'PWA offline-first capabilities rolled out to 15 corporate fleets.' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-16 relative z-10">
      
      {/* Grid: 3D Globe + Mission */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Mission Content */}
        <div className="space-y-6">
          <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block">System Identity</span>
          <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider digital-font">
            Our Digital Core Protocol
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            AssetFlow AI was engineered by a team of full-stack ERP architects, visual designers, and machine learning technicians. Our mission is to bridge the boundary separating physical assets from digital registries.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white/3 border border-white/5 rounded-xl">
              <Target className="w-5 h-5 text-blue-400 mb-2" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider digital-font">Mission Grid</h4>
              <p className="text-slate-500 text-[10px] leading-relaxed mt-1">Deliver absolute visibility across hardware lifecycles.</p>
            </div>
            <div className="p-4 bg-white/3 border border-white/5 rounded-xl">
              <ShieldCheck className="w-5 h-5 text-emerald-400 mb-2" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider digital-font">ISO Compliance</h4>
              <p className="text-slate-500 text-[10px] leading-relaxed mt-1">Implement secure encryption frameworks.</p>
            </div>
          </div>
        </div>

        {/* 3D Rotating Globe on HTML5 Canvas */}
        <div className="flex flex-col items-center justify-center relative">
          <div className="relative aspect-square w-full max-w-[400px] bg-slate-950/45 border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
            <GlobeCanvas />
            
            {/* Globe stats badge overlay */}
            <div className="absolute bottom-4 left-4 p-2 bg-slate-950/80 border border-white/5 rounded-lg">
              <span className="text-[8px] text-blue-400 uppercase tracking-widest block">Global Network Nodes</span>
              <span className="text-xs font-extrabold text-white digital-font">3 Hubs: US / DE / IN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Timeline */}
      <div className="space-y-8 border-t border-white/5 pt-12">
        <div className="text-center max-w-lg mx-auto space-y-2">
          <h2 className="text-xl font-black text-white uppercase tracking-wider digital-font">Chronicle Matrix</h2>
          <p className="text-slate-400 text-xs">A log trace of our historical updates and releases.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {timeline.map((evt, idx) => (
            <div key={idx} className="glass-panel border border-white/5 p-6 rounded-2xl relative overflow-hidden group hover:border-blue-500/20 transition-all duration-300">
              <span className="text-3xl font-black text-blue-500/20 digital-font block mb-3 group-hover:text-blue-500/40 transition-colors">
                {evt.year}
              </span>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider digital-font mb-2">
                {evt.title}
              </h3>
              <p className="text-slate-400 text-[10px] leading-relaxed">
                {evt.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

// 3D Rotating wireframe vector globe
function GlobeCanvas() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let time = 0;

    // Fixed office coordinate nodes (Latitude/Longitude mapped)
    const points = [
      { lat: 37.7749, lng: -122.4194, label: 'San Francisco' }, // US
      { lat: 52.5200, lng: 13.4050, label: 'Berlin' },        // EU
      { lat: 19.0760, lng: 72.8777, label: 'Mumbai' }          // IN
    ];

    const draw = () => {
      time += 0.007;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = 110;

      // Draw outer atmosphere rings
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 15, 0, Math.PI * 2);
      ctx.stroke();

      // Draw latitude lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      for (let lat = -Math.PI / 2; lat <= Math.PI / 2; lat += Math.PI / 8) {
        const r = radius * Math.cos(lat);
        const y = cy + radius * Math.sin(lat);
        ctx.beginPath();
        ctx.ellipse(cx, y, r, r * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw longitude lines
      for (let lon = 0; lon < Math.PI; lon += Math.PI / 8) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius * Math.abs(Math.sin(lon + time)), radius, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw office nodes mapping 3D coordinates
      points.forEach((pt) => {
        const phi = (pt.lat * Math.PI) / 180;
        const theta = (pt.lng * Math.PI) / 180 + time; // rotate with time

        // Calculate 3D sphere coordinate projection
        const x3d = radius * Math.cos(phi) * Math.sin(theta);
        const y3d = radius * Math.sin(phi);
        const z3d = radius * Math.cos(phi) * Math.cos(theta); // depth coordinate

        // Render point only if it is on the front side (z3d >= 0)
        if (z3d >= 0) {
          const screenX = cx + x3d;
          const screenY = cy - y3d;

          ctx.fillStyle = 'rgba(16, 185, 129, 0.95)';
          ctx.beginPath();
          ctx.arc(screenX, screenY, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Outer laser beacon pulse
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(screenX, screenY, 4.5 + Math.abs(Math.sin(time * 3)) * 8, 0, Math.PI * 2);
          ctx.stroke();

          // Print label text
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.font = '8px monospace';
          ctx.fillText(pt.label, screenX + 8, screenY - 4);
        }
      });

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, []);

  return <canvas ref={canvasRef} width={360} height={360} className="w-full h-full" />;
}
