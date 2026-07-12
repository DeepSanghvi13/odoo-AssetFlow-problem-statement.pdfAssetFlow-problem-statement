'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  QrCode, Database, Calendar, Settings, FileSearch, LineChart, 
  Bot, ShieldAlert, Cpu, WifiOff, Bell, UserCheck
} from 'lucide-react';

interface FeatureItem {
  icon: any;
  title: string;
  desc: string;
  visualType: 'qr' | 'database' | 'calendar' | 'maintenance' | 'ai' | 'signal';
  glow: string;
}

export default function FeaturesPage() {
  const features: FeatureItem[] = [
    { icon: QrCode, title: 'QR Asset Tracking', desc: 'Generate secure encrypted tags. Instantly scan profiles via phone HUD.', visualType: 'qr', glow: 'rgba(59, 130, 246, 0.4)' },
    { icon: Database, title: 'Asset Lifecycle Registry', desc: 'Trace purchase logs, active custodians, warranty specs, and value depreciation.', visualType: 'database', glow: 'rgba(16, 185, 129, 0.4)' },
    { icon: Calendar, title: 'Overlaps Booking Engine', desc: 'Secure booking calendar for meeting rooms, vehicles, and projectors without collisions.', visualType: 'calendar', glow: 'rgba(236, 72, 153, 0.4)' },
    { icon: Settings, title: 'Repairs Kanban Pipeline', desc: 'Automate repairs workflow routing. Transition tickets from approved to resolved.', visualType: 'maintenance', glow: 'rgba(249, 115, 22, 0.4)' },
    { icon: Bot, title: 'JARVIS AI Assistant', desc: 'Query assets registry using natural language. Get instant health & location briefs.', visualType: 'ai', glow: 'rgba(139, 92, 246, 0.4)' },
    { icon: WifiOff, title: 'Offline-First Sync Engine', desc: 'Continue operations when offline. Local writes sync automatically when reconnected.', visualType: 'signal', glow: 'rgba(20, 184, 166, 0.4)' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-12 relative z-10">
      
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block">System Capabilities</span>
        <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider digital-font">
          Enterprise Operational Modules
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Robust, secure, and lightning-fast modules running in perfect harmony to synchronize your physical resources.
        </p>
      </div>

      {/* Feature Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <motion.div
              key={idx}
              className="glass-panel hover:bg-slate-900/30 border border-white/5 hover:border-white/15 p-6 rounded-2xl relative overflow-hidden group transition-all duration-300"
              whileHover={{ y: -6 }}
            >
              {/* Card Ambient Background Light */}
              <div 
                className="absolute -top-10 -right-10 w-24 h-24 blur-2xl rounded-full pointer-events-none transition-all group-hover:scale-125"
                style={{ backgroundColor: feat.glow }}
              />

              {/* Icon / Title */}
              <div className="flex items-center space-x-3.5 mb-4">
                <div className="p-3 bg-white/5 border border-white/5 text-blue-400 rounded-xl group-hover:text-emerald-400 transition-colors duration-300">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider digital-font">{feat.title}</h3>
              </div>

              {/* Description */}
              <p className="text-slate-400 text-[11px] leading-relaxed mb-6">
                {feat.desc}
              </p>

              {/* Modular mini-canvas visualizer representations */}
              <div className="w-full h-28 bg-slate-950/60 border border-white/5 rounded-xl relative overflow-hidden flex items-center justify-center">
                <CanvasVisualizer type={feat.visualType} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// Mini Canvas animations corresponding to features
function CanvasVisualizer({ type }: { type: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let time = 0;

    const draw = () => {
      time += 0.04;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      if (type === 'qr') {
        // Glowing laser scans
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - 30, cy - 30, 60, 60);

        ctx.strokeStyle = 'rgba(16, 185, 129, 0.8)';
        ctx.lineWidth = 2;
        const lineY = cy - 30 + (0.5 + Math.sin(time) * 0.5) * 60;
        ctx.beginPath();
        ctx.moveTo(cx - 35, lineY);
        ctx.lineTo(cx + 35, lineY);
        ctx.stroke();

        // Corner targets
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.7)';
        ctx.lineWidth = 1.5;
        // Top-left
        ctx.beginPath(); ctx.moveTo(cx - 30, cy - 20); ctx.lineTo(cx - 30, cy - 30); ctx.lineTo(cx - 20, cy - 30); ctx.stroke();
        // Top-right
        ctx.beginPath(); ctx.moveTo(cx + 30, cy - 20); ctx.lineTo(cx + 30, cy - 30); ctx.lineTo(cx + 20, cy - 30); ctx.stroke();
      } 
      else if (type === 'database') {
        // Rotating database cylinders
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
        ctx.lineWidth = 1.5;

        for (let i = -1; i <= 1; i++) {
          const cyOffset = cy + i * 15;
          ctx.beginPath();
          ctx.ellipse(cx, cyOffset, 20, 6, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(cx - 20, cyOffset);
          ctx.lineTo(cx - 20, cyOffset + 8);
          ctx.moveTo(cx + 20, cyOffset);
          ctx.lineTo(cx + 20, cyOffset + 8);
          ctx.stroke();
        }
      } 
      else if (type === 'calendar') {
        // Time slot blocks
        ctx.fillStyle = 'rgba(236, 72, 153, 0.25)';
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.6)';
        ctx.lineWidth = 1;

        const pulse = Math.abs(Math.sin(time * 0.5)) * 15;
        ctx.fillRect(cx - 40, cy - 10, 30 + pulse, 12);
        ctx.strokeRect(cx - 40, cy - 10, 30 + pulse, 12);

        ctx.fillStyle = 'rgba(59, 130, 246, 0.25)';
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
        ctx.fillRect(cx - 10, cy + 5, 45 - pulse, 12);
        ctx.strokeRect(cx - 10, cy + 5, 45 - pulse, 12);
      } 
      else if (type === 'maintenance') {
        // Pulsing gears or workflow state nodes
        ctx.fillStyle = 'rgba(249, 115, 22, 0.7)';
        ctx.beginPath();
        ctx.arc(cx - 25, cy, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(139, 92, 246, 0.7)';
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(16, 185, 129, 0.7)';
        ctx.beginPath();
        ctx.arc(cx + 25, cy, 6, 0, Math.PI * 2);
        ctx.fill();

        // Connecting lasers
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 19, cy); ctx.lineTo(cx - 6, cy);
        ctx.moveTo(cx + 6, cy); ctx.lineTo(cx + 19, cy);
        ctx.stroke();

        // Flow particle
        ctx.fillStyle = '#fff';
        const flowX = cx - 25 + ((time * 15) % 50);
        ctx.beginPath();
        ctx.arc(flowX, cy, 2, 0, Math.PI * 2);
        ctx.fill();
      } 
      else if (type === 'ai') {
        // Rotating particle swarm
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.stroke();

        // Hologram wave
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.8)';
        ctx.beginPath();
        for (let x = cx - 30; x <= cx + 30; x++) {
          const y = cy + Math.sin(x * 0.15 + time) * 6;
          if (x === cx - 30) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } 
      else if (type === 'signal') {
        // Wireless signal arcs with disconnection warning symbol
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.8)';
        ctx.lineWidth = 1.5;

        for (let r = 1; r <= 3; r++) {
          ctx.beginPath();
          const arcRadius = r * 10;
          ctx.arc(cx, cy + 15, arcRadius, Math.PI + 0.3, -0.3);
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(20, 184, 166, 0.7)';
        ctx.beginPath();
        ctx.arc(cx, cy + 15, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, [type]);

  return <canvas ref={canvasRef} width={200} height={110} className="w-full h-full" />;
}
