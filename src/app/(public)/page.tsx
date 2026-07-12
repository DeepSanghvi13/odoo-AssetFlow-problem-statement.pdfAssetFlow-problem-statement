'use client';

import React, { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Sparkles, ArrowRight, Activity, ShieldCheck, Database, Calendar } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DepartmentNode {
  id: string;
  name: string;
  gx: number; // grid center x
  gy: number; // grid center y
  width: number;
  length: number;
  height: number;
  color: string;
  glow: string;
  roomCount: number;
  desc: string;
}

export default function LandingHomePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredNode, setHoveredNode] = useState<DepartmentNode | null>(null);
  const [rotationAngle, setRotationAngle] = useState(15); // initial isometric rotation
  const [activeTelemetry, setActiveTelemetry] = useState<any>(null);

  const departments: DepartmentNode[] = [
    { id: 'dept-eng', name: 'Engineering Core', gx: -70, gy: -70, width: 60, length: 60, height: 50, color: 'rgba(59, 130, 246, 0.4)', glow: 'rgba(59, 130, 246, 0.9)', roomCount: 12, desc: 'Central servers & tech grid' },
    { id: 'dept-rd', name: 'R&D Labs Alpha', gx: 50, gy: -70, width: 50, length: 50, height: 40, color: 'rgba(16, 185, 129, 0.4)', glow: 'rgba(16, 185, 129, 0.9)', roomCount: 8, desc: 'Holographic hardware dev' },
    { id: 'dept-mkt', name: 'Marketing Sandbox', gx: -70, gy: 50, width: 50, length: 50, height: 35, color: 'rgba(249, 115, 22, 0.4)', glow: 'rgba(249, 115, 22, 0.9)', roomCount: 6, desc: 'Creative design visualizer' },
    { id: 'dept-ops', name: 'Operations Center', gx: 50, gy: 50, width: 60, length: 60, height: 45, color: 'rgba(139, 92, 246, 0.4)', glow: 'rgba(139, 92, 246, 0.9)', roomCount: 10, desc: 'Inventory fleets dispatcher' },
    { id: 'dept-exec', name: 'Executive Suite', gx: 0, gy: 0, width: 40, length: 40, height: 65, color: 'rgba(236, 72, 153, 0.4)', glow: 'rgba(236, 72, 153, 0.9)', roomCount: 4, desc: 'Core protocols command suite' }
  ];

  // Render high-performance Isometric canvas Digital Twin
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let time = 0;
    let mouseX = -9999;
    let mouseY = -9999;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      mouseX = (e.clientX - rect.left) * scaleX;
      mouseY = (e.clientY - rect.top) * scaleY;
    };

    const handleMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    // Wandering employee dots and cybertrucks
    const workers = Array.from({ length: 8 }, () => ({
      gx: (Math.random() - 0.5) * 160,
      gy: (Math.random() - 0.5) * 160,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4
    }));

    const trucks = Array.from({ length: 2 }, (_, idx) => ({
      gx: -180 + idx * 160,
      gy: 150,
      vx: 0.6,
      vy: 0
    }));

    const drawLoop = () => {
      time += 0.005;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 50;
      const scale = 1.35;
      const angleRad = (rotationAngle * Math.PI) / 180;

      // Project 3D vector coordinates to 2D isometric screen space
      const project = (gx: number, gy: number, gz: number) => {
        const rx = gx * Math.cos(angleRad) - gy * Math.sin(angleRad);
        const ry = gx * Math.sin(angleRad) + gy * Math.cos(angleRad);
        const x = cx + (rx - ry) * 0.866 * scale;
        const y = cy + (rx + ry) * 0.5 * scale - gz * scale;
        return { x, y };
      };

      // 1. Draw floor plate
      ctx.fillStyle = 'rgba(10, 20, 40, 0.25)';
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const p1 = project(-200, -200, 0);
      const p2 = project(200, -200, 0);
      const p3 = project(200, 200, 0);
      const p4 = project(-200, 200, 0);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Grid Base details
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.05)';
      for (let g = -160; g <= 160; g += 40) {
        ctx.beginPath();
        const start1 = project(g, -200, 0);
        const end1 = project(g, 200, 0);
        ctx.moveTo(start1.x, start1.y);
        ctx.lineTo(end1.x, end1.y);
        ctx.stroke();

        ctx.beginPath();
        const start2 = project(-200, g, 0);
        const end2 = project(200, g, 0);
        ctx.moveTo(start2.x, start2.y);
        ctx.lineTo(end2.x, end2.y);
        ctx.stroke();
      }

      // 2. Draw building nodes in isometric depth order
      let currentHover: DepartmentNode | null = null;

      const sortedNodes = [...departments].sort((a, b) => {
        const projA = a.gx * Math.cos(angleRad) + a.gy * Math.sin(angleRad);
        const projB = b.gx * Math.cos(angleRad) + b.gy * Math.sin(angleRad);
        return projA - projB;
      });

      sortedNodes.forEach((node) => {
        const x = node.gx;
        const y = node.gy;
        const w = node.width / 2;
        const l = node.length / 2;
        const h = node.height + Math.sin(time * 3 + node.gx) * 3;

        // Face projections
        const frontLeft = [project(x - w, y - l, 0), project(x + w, y - l, 0), project(x + w, y - l, h), project(x - w, y - l, h)];
        const frontRight = [project(x + w, y - l, 0), project(x + w, y + l, 0), project(x + w, y + l, h), project(x + w, y - l, h)];
        const top = [project(x - w, y - l, h), project(x + w, y - l, h), project(x + w, y + l, h), project(x - w, y + l, h)];

        // Simple point-in-polygon bounding box hover check
        let isHovered = false;
        if (mouseX !== -9999 && mouseY !== -9999) {
          const minX = Math.min(frontLeft[0].x, frontRight[1].x, top[3].x, top[1].x);
          const maxX = Math.max(frontLeft[0].x, frontRight[1].x, top[3].x, top[1].x);
          const minY = Math.min(frontLeft[0].y, top[2].y, frontLeft[2].y, frontRight[2].y);
          const maxY = Math.max(frontLeft[0].y, top[2].y, frontLeft[2].y, frontRight[2].y);

          if (mouseX >= minX && mouseX <= maxX && mouseY >= minY && mouseY <= maxY) {
            isHovered = true;
            currentHover = node;
          }
        }

        // Apply colors
        ctx.fillStyle = isHovered ? 'rgba(59, 130, 246, 0.45)' : node.color;
        ctx.strokeStyle = isHovered ? node.glow : 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = isHovered ? 2 : 1;

        // Front left face
        ctx.beginPath();
        ctx.moveTo(frontLeft[0].x, frontLeft[0].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(frontLeft[i].x, frontLeft[i].y);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Front right face
        ctx.fillStyle = isHovered ? 'rgba(59, 130, 246, 0.35)' : 'rgba(255, 255, 255, 0.03)';
        ctx.beginPath();
        ctx.moveTo(frontRight[0].x, frontRight[0].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(frontRight[i].x, frontRight[i].y);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Top face
        ctx.fillStyle = isHovered ? 'rgba(59, 130, 246, 0.55)' : 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(top[0].x, top[0].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(top[i].x, top[i].y);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Holographic vertical laser scans
        if (isHovered) {
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
          ctx.lineWidth = 1;
          const laserH = h * (0.5 + Math.sin(time * 5) * 0.5);
          ctx.beginPath();
          const scan1 = project(x - w, y - l, laserH);
          const scan2 = project(x + w, y - l, laserH);
          const scan3 = project(x + w, y + l, laserH);
          const scan4 = project(x - w, y + l, laserH);
          ctx.moveTo(scan1.x, scan1.y);
          ctx.lineTo(scan2.x, scan2.y);
          ctx.lineTo(scan3.x, scan3.y);
          ctx.lineTo(scan4.x, scan4.y);
          ctx.closePath();
          ctx.stroke();
        }
      });

      // Update hovered node state
      if (currentHover !== hoveredNode) {
        setHoveredNode(currentHover);
      }

      // 3. Draw walking employees dots
      workers.forEach((worker) => {
        worker.gx += worker.vx;
        worker.gy += worker.vy;

        // Bounce borders
        if (Math.abs(worker.gx) > 170) worker.vx *= -1;
        if (Math.abs(worker.gy) > 170) worker.vy *= -1;

        ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
        ctx.shadowBlur = 4;
        const pos = project(worker.gx, worker.gy, 0);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 4. Draw moving cybertruck dots
      trucks.forEach((t) => {
        t.gx += t.vx;
        if (t.gx > 180) t.gx = -180;

        ctx.fillStyle = 'rgba(234, 179, 8, 0.9)';
        const pos = project(t.gx, t.gy, 0);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // HUD overlay overlays
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.font = '8px Orbitron';
      ctx.fillText('DIAGNOSTICS: TWIN_OK', 20, 30);
      ctx.fillText(`CAM_ANGLE: ${rotationAngle}°`, 20, 42);

      frameId = requestAnimationFrame(drawLoop);
    };

    drawLoop();
    return () => {
      cancelAnimationFrame(frameId);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [rotationAngle, hoveredNode]);

  // Telemetry generator
  useEffect(() => {
    if (hoveredNode) {
      setActiveTelemetry({
        name: hoveredNode.name,
        desc: hoveredNode.desc,
        assets: Math.round(15 + hoveredNode.roomCount * 4.5),
        health: Math.round(85 + Math.random() * 14),
        utilization: Math.round(60 + Math.random() * 35)
      });
    } else {
      setActiveTelemetry(null);
    }
  }, [hoveredNode]);

  const handleLaunchConfetti = () => {
    confetti({ particleCount: 50, spread: 60, colors: ['#3b82f6', '#10b981'] });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 min-h-[75vh]">
      
      {/* 1. LEFT COLUMN: HERO INFORMATION */}
      <div className="space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/25 rounded-full">
          <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-300">JARVIS ERP OS v5.2</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.1] uppercase tracking-wider digital-font">
          AI Powered<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            Enterprise Asset
          </span><br />
          Intelligence
        </h1>

        <p className="text-slate-400 text-sm sm:text-base max-w-lg leading-relaxed">
          Unlock cinematic 3D digital twins, QR HUD optical scanning, predictive repairs pipeline scheduling, and holographic JARVIS assistant search interfaces.
        </p>

        {/* CTA Actions */}
        <div className="flex flex-wrap gap-4 pt-2">
          <Link
            href="/book-demo"
            className="px-6 py-3.5 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white text-xs font-black uppercase tracking-widest rounded-xl transition shadow-[0_0_25px_rgba(59,130,246,0.3)] flex items-center space-x-2"
          >
            <span>Book Live Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/signup"
            onClick={handleLaunchConfetti}
            className="px-6 py-3.5 bg-slate-900 border border-white/10 hover:border-blue-500/40 text-slate-300 hover:text-white text-xs font-black uppercase tracking-widest rounded-xl transition"
          >
            Start Free Trial
          </Link>

          <Link
            href="/login"
            className="px-4 py-3.5 text-slate-400 hover:text-white text-xs font-bold uppercase tracking-wider transition flex items-center space-x-1.5"
          >
            <Play className="w-4 h-4 text-blue-500 shrink-0 fill-current" />
            <span>Watch HUD Demo</span>
          </Link>
        </div>

        {/* Floating KPI counts */}
        <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/5">
          {[
            { icon: Database, label: 'Assets Tracked', val: '24,980' },
            { icon: ShieldCheck, label: 'Audit Compliance', val: '100%' },
            { icon: Calendar, label: 'Active Bookings', val: '1.2M+' }
          ].map((kpi, kIdx) => {
            const Icon = kpi.icon;
            return (
              <div key={kIdx} className="space-y-1">
                <div className="flex items-center space-x-1 text-slate-500">
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-[9px] uppercase tracking-wider font-extrabold">{kpi.label}</span>
                </div>
                <span className="text-xl font-black text-slate-200 digital-font block">{kpi.val}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. RIGHT COLUMN: 3D DIGITAL TWIN CANVAS */}
      <div className="flex flex-col items-center justify-center relative">
        {/* Glow border ring */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.06),transparent_70%)] pointer-events-none" />

        {/* Rotate HUD controller */}
        <div className="absolute top-2 right-6 flex items-center space-x-2 z-20">
          <span className="text-[8px] text-slate-500 uppercase tracking-widest font-extrabold">Rotate OS View</span>
          <input 
            type="range"
            min="0"
            max="90"
            value={rotationAngle}
            onChange={(e) => setRotationAngle(parseInt(e.target.value))}
            className="w-20 accent-blue-500 bg-slate-900 border border-white/10 rounded h-1 cursor-pointer"
          />
        </div>

        <div className="relative aspect-square w-full max-w-[500px] border border-white/5 rounded-2xl bg-slate-950/45 backdrop-blur-xl overflow-hidden shadow-2xl flex items-center justify-center">
          <canvas ref={canvasRef} width={500} height={500} className="w-full h-full cursor-crosshair" />

          {/* Telemetry info block overlay */}
          <AnimatePresence>
            {activeTelemetry && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                className="absolute bottom-4 left-4 right-4 glass-panel border border-blue-500/20 bg-slate-950/90 p-4 z-20"
              >
                <div className="flex justify-between items-start border-b border-white/5 pb-2 mb-2">
                  <div>
                    <span className="text-[8px] text-blue-400 font-extrabold uppercase tracking-widest block">Sector telemetry</span>
                    <h4 className="text-xs font-black text-white uppercase digital-font">{activeTelemetry.name}</h4>
                  </div>
                  <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 text-[8px] font-extrabold rounded uppercase tracking-wider border border-emerald-500/20">
                    Active Twin
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed mb-3">{activeTelemetry.desc}</p>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                  <div className="p-1.5 bg-white/3 border border-white/5 rounded-lg">
                    <span className="text-slate-500 block text-[8px] uppercase">Registered Devices</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{activeTelemetry.assets} nodes</span>
                  </div>
                  <div className="p-1.5 bg-white/3 border border-white/5 rounded-lg">
                    <span className="text-slate-500 block text-[8px] uppercase">Telemetry Health</span>
                    <span className="font-extrabold text-emerald-400 mt-0.5 block">{activeTelemetry.health}%</span>
                  </div>
                  <div className="p-1.5 bg-white/3 border border-white/5 rounded-lg">
                    <span className="text-slate-500 block text-[8px] uppercase">Allocation Ratio</span>
                    <span className="font-extrabold text-blue-400 mt-0.5 block">{activeTelemetry.utilization}%</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
