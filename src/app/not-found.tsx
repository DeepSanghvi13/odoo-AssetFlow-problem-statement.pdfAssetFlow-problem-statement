'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowLeft, Space } from 'lucide-react';

export default function NotFoundPage() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let time = 0;

    // Stars background
    const stars = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.5 + 0.5,
      speed: Math.random() * 0.2 + 0.05
    }));

    const draw = () => {
      time += 0.015;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Draw starfield
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      stars.forEach((star) => {
        star.y += star.speed;
        if (star.y > canvas.height) star.y = 0;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw floating astronaut / lost device box representation
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
      ctx.lineWidth = 1.5;

      const floatY = cy - 20 + Math.sin(time) * 15;
      const floatX = cx + Math.cos(time * 0.7) * 10;

      // Draw astronaut helmet / sphere representation
      ctx.fillStyle = 'rgba(10, 20, 50, 0.45)';
      ctx.beginPath();
      ctx.arc(floatX, floatY, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Visor screen reflection
      ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.85)';
      ctx.beginPath();
      ctx.ellipse(floatX + 5, floatY - 2, 12, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Draw antenna laser ping
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
      ctx.beginPath();
      ctx.moveTo(floatX - 10, floatY - 20);
      ctx.lineTo(floatX - 18, floatY - 35);
      ctx.stroke();

      ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
      ctx.beginPath();
      ctx.arc(floatX - 18, floatY - 35, 3, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing telemetry ping ring
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.beginPath();
      ctx.arc(floatX - 18, floatY - 35, 3 + Math.abs(Math.sin(time * 4)) * 14, 0, Math.PI * 2);
      ctx.stroke();

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div className="min-h-screen bg-[#030612] flex flex-col items-center justify-center px-4 relative overflow-hidden selection:bg-red-500/20 selection:text-white">
      {/* Background grids */}
      <div className="absolute inset-0 bg-mesh-dark pointer-events-none opacity-40" />

      <div className="max-w-md w-full text-center space-y-6 relative z-10">
        
        {/* Floating astronaut canvas */}
        <div className="w-56 h-56 mx-auto border border-white/5 bg-slate-950/60 rounded-full overflow-hidden shadow-2xl relative">
          <canvas ref={canvasRef} width={224} height={224} className="w-full h-full" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-red-500/10 border border-red-500/25 rounded-full text-red-400 mx-auto">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="text-[9px] font-black uppercase tracking-widest">Lost Asset Alert</span>
          </div>
          
          <h1 className="text-4xl font-black text-white uppercase tracking-wider digital-font">
            404 NOT FOUND
          </h1>
          <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
            The profile node or asset code coordinate you are querying is currently floating outside the organizational grid network.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center space-x-2 px-6 py-3 bg-slate-900 border border-white/10 hover:border-blue-500/35 text-slate-300 hover:text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all duration-300 shadow-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit void sector</span>
        </Link>
      </div>
    </div>
  );
}
