'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Activity, Factory, Compass, GraduationCap, ChevronRight } from 'lucide-react';

interface SolutionItem {
  id: string;
  icon: any;
  title: string;
  tagline: string;
  benefits: string[];
  canvasType: 'office' | 'hospital' | 'factory' | 'logistics';
  glowColor: string;
}

export default function SolutionsPage() {
  const [activeSolution, setActiveSolution] = useState<string>('sol-office');

  const solutions: SolutionItem[] = [
    {
      id: 'sol-office',
      icon: Building2,
      title: 'Corporate HQ Networks',
      tagline: 'Optimize desk checkins, resource allocations, and employee hardware distribution.',
      benefits: ['Eliminate space double-booking collisions', 'Real-time active holder audit checks', 'Automated employee onboard device shipping'],
      canvasType: 'office',
      glowColor: '#3b82f6'
    },
    {
      id: 'sol-hospital',
      icon: Activity,
      title: 'Hospitals & Medical Care',
      tagline: 'Track life-critical cardiac monitors, beds, and mobile ventilators across rooms.',
      benefits: ['Instant GPS indoor locator lookup', 'Preventative maintenance calibrations alerts', 'Trace cleaning and safety status logs'],
      canvasType: 'hospital',
      glowColor: '#10b981'
    },
    {
      id: 'sol-factory',
      icon: Factory,
      title: 'Manufacturing Plants',
      tagline: 'Evaluate robotic lines, milling devices, and high-pressure valves health indices.',
      benefits: ['Vibration anomalies predictions indicators', 'Offline diagnostics logs store fallback', 'Automatic scheduled maintenance triggers'],
      canvasType: 'factory',
      glowColor: '#f59e0b'
    },
    {
      id: 'sol-logistics',
      icon: Compass,
      title: 'Logistics & Warehouses',
      tagline: 'Control logistics delivery trucks, shipping palettes, and scanners.',
      benefits: ['Live transit GPS checkpoints reporting', 'Cargo loading allocation calculator', 'Tag scans audits compliance ledgers'],
      canvasType: 'logistics',
      glowColor: '#8b5cf6'
    }
  ];

  const currentSelection = solutions.find((s) => s.id === activeSolution) || solutions[0];

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-12 relative z-10">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block">Operational Verticals</span>
        <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider digital-font">
          Industry-Specific Architectures
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Tailored interfaces and rules designed to synchronize your physical assets across sectors.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Selectors list */}
        <div className="space-y-4">
          {solutions.map((sol) => {
            const Icon = sol.icon;
            const active = sol.id === activeSolution;
            return (
              <button
                key={sol.id}
                onClick={() => setActiveSolution(sol.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-300 flex items-center justify-between ${
                  active 
                    ? 'bg-blue-600/10 border-blue-500/30 text-white shadow-lg' 
                    : 'bg-slate-950/20 border-white/5 text-slate-400 hover:bg-slate-900/25 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <div className={`p-2 rounded-lg border ${
                    active ? 'bg-blue-500/20 border-blue-500/30 text-blue-400' : 'bg-white/3 border-white/5'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider digital-font">{sol.title}</h3>
                    <span className="text-[9px] text-slate-500 block uppercase font-semibold">Ready Module</span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 transition ${active ? 'translate-x-1 text-blue-400' : ''}`} />
              </button>
            );
          })}
        </div>

        {/* Right Side: Showcase visual and details */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 glass-panel border border-white/5 p-6 rounded-2xl">
          {/* Details */}
          <div className="space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[8px] text-blue-400 font-extrabold uppercase tracking-widest block">Solution Brief</span>
              <h2 className="text-lg font-black text-white uppercase digital-font">{currentSelection.title}</h2>
              <p className="text-slate-400 text-xs leading-relaxed">{currentSelection.tagline}</p>
            </div>

            <div className="space-y-3.5">
              <span className="text-[8px] text-slate-500 font-extrabold uppercase tracking-widest block">AI-Assisted Capabilities</span>
              <ul className="space-y-3">
                {currentSelection.benefits.map((ben, bIdx) => (
                  <li key={bIdx} className="flex items-start space-x-2.5 text-xs text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                    <span>{ben}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button className="w-full py-2.5 bg-slate-900 border border-white/10 hover:border-blue-500/35 text-slate-300 hover:text-white rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-300">
              Generate PDF Blueprint
            </button>
          </div>

          {/* Isometric Interactive Visualizer Canvas */}
          <div className="w-full aspect-square md:aspect-auto md:h-full bg-slate-950/70 border border-white/5 rounded-xl relative overflow-hidden flex items-center justify-center min-h-[250px]">
            <SolutionCanvas type={currentSelection.canvasType} glow={currentSelection.glowColor} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Mini interactive industry grid
function SolutionCanvas({ type, glow }: { type: string; glow: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let time = 0;

    const draw = () => {
      time += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Draw cyber floor grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      for (let x = -80; x <= 80; x += 20) {
        ctx.beginPath();
        ctx.moveTo(cx + x, cy - 60); ctx.lineTo(cx + x, cy + 60);
        ctx.moveTo(cx - 80, cy + x); ctx.lineTo(cx + 80, cy + x);
        ctx.stroke();
      }

      if (type === 'office') {
        // Office desks configuration
        ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            const rx = cx + i * 35;
            const ry = cy + j * 30;
            ctx.fillRect(rx - 8, ry - 5, 16, 10);
            ctx.strokeRect(rx - 8, ry - 5, 16, 10);

            // Active monitor indicator
            ctx.fillStyle = Math.sin(time + i + j) > 0 ? '#10b981' : '#64748b';
            ctx.beginPath();
            ctx.arc(rx, ry - 8, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } 
      else if (type === 'hospital') {
        // Heart monitor signal lines
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = cx - 70; x <= cx + 70; x += 2) {
          let y = cy + Math.sin(x * 0.1) * 3;
          // Pulse jump
          const pulseLoc = cx + Math.sin(time * 1.5) * 50;
          if (Math.abs(x - pulseLoc) < 8) {
            y = cy - 25 + Math.sin(x * 2) * 15;
          }
          if (x === cx - 70) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } 
      else if (type === 'factory') {
        // Rotating valve / valve nodes pressure indicator
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const lineX = cx + Math.cos(time) * 30;
        const lineY = cy + Math.sin(time) * 30;
        ctx.lineTo(lineX, lineY);
        ctx.stroke();

        // Pressure sensor logs
        ctx.fillStyle = '#fff';
        ctx.font = '8px monospace';
        ctx.fillText('PSI: 320.4', cx - 22, cy + 45);
      } 
      else if (type === 'logistics') {
        // Shipping route paths
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 45, 0, Math.PI * 2);
        ctx.stroke();

        // Target locator dot
        ctx.fillStyle = 'rgba(139, 92, 246, 0.95)';
        const dotX = cx + Math.cos(time * 0.7) * 45;
        const dotY = cy + Math.sin(time * 0.7) * 45;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, [type, glow]);

  return <canvas ref={canvasRef} width={250} height={250} className="w-full h-full" />;
}
