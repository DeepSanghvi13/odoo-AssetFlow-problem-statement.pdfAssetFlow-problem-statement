'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import { Layers, RotateCw, Sparkles, Navigation, Info, Users } from 'lucide-react';

interface Building {
  id: string;
  name: string;
  gridX: number; // grid center X
  gridY: number; // grid center Y
  width: number;
  length: number;
  height: number;
  color: string;
  glowColor: string;
  roomCount: number;
  description: string;
}

export default function OfficeMap3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredBuilding, setHoveredBuilding] = useState<Building | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [rotationAngle, setRotationAngle] = useState(0); // in degrees
  const [viewMode, setViewMode] = useState<'3D' | '2D' | 'Wireframe'>('3D');
  const [showEmployeeDots, setShowEmployeeDots] = useState(true);
  const [showPaths, setShowPaths] = useState(true);

  const assets = useAssetStore((state) => state.assets);
  const departments = useAssetStore((state) => state.departments);
  const employees = useAssetStore((state) => state.employees);

  // Buildings definitions
  const buildings: Building[] = [
    { id: 'dept-3', name: 'Engineering Hub', gridX: -80, gridY: -80, width: 70, length: 70, height: 60, color: 'rgba(59, 130, 246, 0.45)', glowColor: 'rgba(59, 130, 246, 0.8)', roomCount: 8, description: 'Core product dev, servers, tech racks.' },
    { id: 'dept-5', name: 'R&D Labs & Quantum Computing', gridX: 60, gridY: -80, width: 60, length: 60, height: 50, color: 'rgba(16, 185, 129, 0.45)', glowColor: 'rgba(16, 185, 129, 0.8)', roomCount: 4, description: 'Hardware testing, 3D printers, Cybertruck docks.' },
    { id: 'dept-4', name: 'Marketing & Design Sandbox', gridX: -80, gridY: 60, width: 60, length: 60, height: 45, color: 'rgba(249, 115, 22, 0.45)', glowColor: 'rgba(249, 115, 22, 0.8)', roomCount: 3, description: 'Creative suites, holographic visual labs.' },
    { id: 'dept-2', name: 'Operations Command Center', gridX: 60, gridY: 60, width: 70, length: 70, height: 55, color: 'rgba(139, 92, 246, 0.45)', glowColor: 'rgba(139, 92, 246, 0.8)', roomCount: 6, description: 'Inventory management, dispatch hubs.' },
    { id: 'dept-1', name: 'Executive Suite & Boardroom', gridX: 0, gridY: 0, width: 50, length: 50, height: 75, color: 'rgba(236, 72, 153, 0.45)', glowColor: 'rgba(236, 72, 153, 0.8)', roomCount: 5, description: 'Administrative, finance panels, key vaults.' }
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Track mouse coordinates on canvas
    let mouseX = -9999;
    let mouseY = -9999;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      // Calculate coordinates respecting canvas DPI scale
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      mouseX = (e.clientX - rect.left) * scaleX;
      mouseY = (e.clientY - rect.top) * scaleY;
    };

    const handleMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    const handleCanvasClick = () => {
      if (hoveredBuilding) {
        setSelectedBuilding(hoveredBuilding);
      } else {
        setSelectedBuilding(null);
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    canvas.addEventListener('click', handleCanvasClick);

    // Particles system for employees and ambient glows
    interface Particle {
      x: number;
      y: number;
      targetX: number;
      targetY: number;
      speed: number;
      color: string;
      size: number;
      progress: number;
    }

    const employeeParticles: Particle[] = Array.from({ length: 15 }, () => {
      const b = buildings[Math.floor(Math.random() * buildings.length)];
      return {
        x: b.gridX + (Math.random() - 0.5) * 30,
        y: b.gridY + (Math.random() - 0.5) * 30,
        targetX: b.gridX,
        targetY: b.gridY,
        speed: 0.005 + Math.random() * 0.01,
        color: 'rgba(56, 189, 248, 0.9)',
        size: 2.5,
        progress: Math.random()
      };
    });

    const carParticles: Particle[] = Array.from({ length: 4 }, (_, idx) => ({
      x: -250 + idx * 120,
      y: 190,
      targetX: 250,
      targetY: 190,
      speed: 0.5 + Math.random() * 0.5,
      color: 'rgba(234, 179, 8, 0.8)',
      size: 4,
      progress: 0
    }));

    // Principal draw loop
    const render = () => {
      time += 0.01;
      
      // Clear with radial gradient
      ctx.fillStyle = '#050814';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Ambient background grids & details
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += 40) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // Draw HUD rings
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2 + 50, 280, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.05)';
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2 + 50, 340, 0, Math.PI * 2);
      ctx.stroke();

      // Matrix coordinates projection constants
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 60;
      const scale = 1.3;
      const angleRad = (rotationAngle * Math.PI) / 180;

      // Isometric projection math helper
      const project = (gx: number, gy: number, gz: number) => {
        // Rotate inputs first
        const rx = gx * Math.cos(angleRad) - gy * Math.sin(angleRad);
        const ry = gx * Math.sin(angleRad) + gy * Math.cos(angleRad);
        // Project to iso screen space
        const x = cx + (rx - ry) * 0.866 * scale;
        const y = cy + (rx + ry) * 0.5 * scale - gz * scale;
        return { x, y };
      };

      // Draw Grid Base (Floor Plate)
      ctx.fillStyle = 'rgba(10, 25, 47, 0.3)';
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const p1 = project(-220, -220, 0);
      const p2 = project(220, -220, 0);
      const p3 = project(220, 220, 0);
      const p4 = project(-220, 220, 0);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draw Isometric Grid lines on base
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.06)';
      for (let g = -200; g <= 200; g += 40) {
        ctx.beginPath();
        const start1 = project(g, -220, 0);
        const end1 = project(g, 220, 0);
        ctx.moveTo(start1.x, start1.y);
        ctx.lineTo(end1.x, end1.y);
        ctx.stroke();

        ctx.beginPath();
        const start2 = project(-220, g, 0);
        const end2 = project(220, g, 0);
        ctx.moveTo(start2.x, start2.y);
        ctx.lineTo(end2.x, end2.y);
        ctx.stroke();
      }

      // Draw Parking Lots and Pathways
      if (showPaths) {
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.15)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        const pathStart = project(-220, 190, 0);
        const pathEnd = project(220, 190, 0);
        ctx.moveTo(pathStart.x, pathStart.y);
        ctx.lineTo(pathEnd.x, pathEnd.y);
        ctx.stroke();

        // Draw parking boxes
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 1;
        for (let bx = -150; bx <= 150; bx += 40) {
          ctx.beginPath();
          const bp1 = project(bx - 15, 175, 0);
          const bp2 = project(bx + 15, 175, 0);
          const bp3 = project(bx + 15, 205, 0);
          const bp4 = project(bx - 15, 205, 0);
          ctx.moveTo(bp1.x, bp1.y);
          ctx.lineTo(bp2.x, bp2.y);
          ctx.lineTo(bp3.x, bp3.y);
          ctx.lineTo(bp4.x, bp4.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // Update and Draw Cars
      carParticles.forEach((car) => {
        car.x += car.speed;
        if (car.x > 220) {
          car.x = -220;
          car.speed = 0.5 + Math.random() * 0.5;
        }
        const cp = project(car.x, 190, 0);
        // Draw cybertruck-like bounding box
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.shadowColor = 'rgba(234, 179,  yellow, 0.8)';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      });

      // Track hovering building
      let currentHovered: Building | null = null;
      let minDistance = 99999;

      // Draw Department Buildings
      // Sort buildings back-to-front (depth sort) based on rotated grid coordinates
      const sortedBuildings = [...buildings].sort((a, b) => {
        const rotA = a.gridX * Math.cos(angleRad) + a.gridY * Math.sin(angleRad);
        const rotB = b.gridX * Math.cos(angleRad) + b.gridY * Math.sin(angleRad);
        return rotA - rotB; // smaller (further back) first
      });

      sortedBuildings.forEach((b) => {
        const bp = project(b.gridX, b.gridY, 0);

        // Hover test (bounding circle radius based on building length)
        const dist = Math.hypot(mouseX - bp.x, mouseY - (bp.y - (b.height / 2) * scale));
        if (dist < 55 && dist < minDistance) {
          minDistance = dist;
          currentHovered = b;
        }

        const isHovered = (hoveredBuilding?.id === b.id);
        const isSelected = (selectedBuilding?.id === b.id);
        
        // Dynamic glow factor
        const pulse = 1 + 0.1 * Math.sin(time * 3 + b.gridX);
        const drawHeight = b.height * (isHovered ? 1.05 : 1);

        // Calculate building vertices
        const w = b.width / 2;
        const l = b.length / 2;

        const baseCorners = [
          project(b.gridX - w, b.gridY - l, 0), // left
          project(b.gridX + w, b.gridY - l, 0), // back
          project(b.gridX + w, b.gridY + l, 0), // right
          project(b.gridX - w, b.gridY + l, 0)  // front
        ];

        const topCorners = [
          project(b.gridX - w, b.gridY - l, drawHeight),
          project(b.gridX + w, b.gridY - l, drawHeight),
          project(b.gridX + w, b.gridY + l, drawHeight),
          project(b.gridX - w, b.gridY + l, drawHeight)
        ];

        // Wireframe details
        if (viewMode === 'Wireframe') {
          ctx.strokeStyle = isHovered ? b.glowColor : 'rgba(255, 255, 255, 0.3)';
          ctx.lineWidth = isHovered ? 2 : 1;
          
          // Draw bottom ring
          ctx.beginPath();
          ctx.moveTo(baseCorners[0].x, baseCorners[0].y);
          for (let k = 1; k < 4; k++) ctx.lineTo(baseCorners[k].x, baseCorners[k].y);
          ctx.closePath();
          ctx.stroke();

          // Draw top ring
          ctx.beginPath();
          ctx.moveTo(topCorners[0].x, topCorners[0].y);
          for (let k = 1; k < 4; k++) ctx.lineTo(topCorners[k].x, topCorners[k].y);
          ctx.closePath();
          ctx.stroke();

          // Draw pillars
          for (let k = 0; k < 4; k++) {
            ctx.beginPath();
            ctx.moveTo(baseCorners[k].x, baseCorners[k].y);
            ctx.lineTo(topCorners[k].x, topCorners[k].y);
            ctx.stroke();
          }
          return;
        }

        // Draw 3D Solid Faces
        // Left Face (Corners 0 -> 3 -> Top 3 -> Top 0)
        ctx.fillStyle = isHovered 
          ? b.glowColor.replace('0.8', '0.25') 
          : b.color.replace('0.45', '0.25');
        ctx.beginPath();
        ctx.moveTo(baseCorners[0].x, baseCorners[0].y);
        ctx.lineTo(baseCorners[3].x, baseCorners[3].y);
        ctx.lineTo(topCorners[3].x, topCorners[3].y);
        ctx.lineTo(topCorners[0].x, topCorners[0].y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isHovered ? b.glowColor : 'rgba(255, 255, 255, 0.1)';
        ctx.stroke();

        // Right Face (Corners 3 -> 2 -> Top 2 -> Top 3)
        ctx.fillStyle = isHovered
          ? b.glowColor.replace('0.8', '0.35')
          : b.color.replace('0.45', '0.35');
        ctx.beginPath();
        ctx.moveTo(baseCorners[3].x, baseCorners[3].y);
        ctx.lineTo(baseCorners[2].x, baseCorners[2].y);
        ctx.lineTo(topCorners[2].x, topCorners[2].y);
        ctx.lineTo(topCorners[3].x, topCorners[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Top Roof (Top Corners 0 -> 1 -> 2 -> 3)
        ctx.fillStyle = isHovered
          ? b.glowColor.replace('0.8', '0.5')
          : b.color.replace('0.45', '0.5');
        ctx.beginPath();
        ctx.moveTo(topCorners[0].x, topCorners[0].y);
        ctx.lineTo(topCorners[1].x, topCorners[1].y);
        ctx.lineTo(topCorners[2].x, topCorners[2].y);
        ctx.lineTo(topCorners[3].x, topCorners[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Draw glowing tech panels on roof
        ctx.strokeStyle = b.glowColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const roofInner0 = project(b.gridX - w + 10, b.gridY - l + 10, drawHeight);
        const roofInner2 = project(b.gridX + w - 10, b.gridY + l - 10, drawHeight);
        ctx.strokeRect(roofInner0.x, roofInner0.y, 4, 4);

        // Animated windows/light rays on sides
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.shadowColor = b.glowColor;
        ctx.shadowBlur = 8;
        const windowStep = 15;
        for (let wx = -w + 10; wx < w - 5; wx += windowStep) {
          const winBase = project(b.gridX + wx, b.gridY + l, drawHeight * 0.4);
          if (Math.sin(time * 2 + wx) > 0.2) {
            ctx.fillRect(winBase.x - 2, winBase.y - 4, 3, 5);
          }
        }
        ctx.shadowBlur = 0; // reset

        // Draw glow aura on base if hovered/selected
        if (isHovered || isSelected) {
          ctx.strokeStyle = b.glowColor;
          ctx.lineWidth = isSelected ? 3 : 1.5;
          ctx.shadowColor = b.glowColor;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(baseCorners[0].x, baseCorners[0].y);
          for (let k = 1; k < 4; k++) ctx.lineTo(baseCorners[k].x, baseCorners[k].y);
          ctx.closePath();
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Draw HUD labeling lines above buildings
        if (isHovered) {
          const roofCenter = project(b.gridX, b.gridY, drawHeight);
          ctx.strokeStyle = b.glowColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(roofCenter.x, roofCenter.y);
          ctx.lineTo(roofCenter.x, roofCenter.y - 30);
          ctx.lineTo(roofCenter.x + 30, roofCenter.y - 30);
          ctx.stroke();

          // Render labeling text in context
          ctx.fillStyle = '#ffffff';
          ctx.font = '10px Orbitron';
          ctx.fillText(b.name.toUpperCase(), roofCenter.x + 35, roofCenter.y - 27);
        }
      });

      // Update hovered building
      setHoveredBuilding(currentHovered);

      // Draw Employee Dots moving inside buildings or along corridors
      if (showEmployeeDots) {
        employeeParticles.forEach((p) => {
          // Wander behavior: pick a building coordinate and wander
          p.progress += p.speed;
          if (p.progress >= 1) {
            p.progress = 0;
            // Pick a random target building
            const targetB = buildings[Math.floor(Math.random() * buildings.length)];
            p.targetX = targetB.gridX + (Math.random() - 0.5) * (targetB.width - 20);
            p.targetY = targetB.gridY + (Math.random() - 0.5) * (targetB.length - 20);
          }

          // Linear interpolation (lerp)
          p.x += (p.targetX - p.x) * 0.02;
          p.y += (p.targetY - p.y) * 0.02;

          const pPos = project(p.x, p.y, 4); // float slightly above base
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 4;
          ctx.beginPath();
          ctx.arc(pPos.x, pPos.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [rotationAngle, viewMode, showEmployeeDots, showPaths]);

  // Aggregate telemetry details
  const getBdgTelemetry = (bId: string) => {
    const dept = departments.find((d) => d.id === bId);
    if (!dept) return { head: 'None', employees: 0, assetsCount: 0 };
    const head = employees.find((e) => e.id === dept.headId)?.name || 'Vacant';
    const deptEmpCount = employees.filter((e) => e.department === dept.name).length;
    const deptAssets = assets.filter((a) => a.department === dept.name).length;
    return { head, employees: deptEmpCount, assetsCount: deptAssets };
  };

  return (
    <div className="relative w-full h-[400px] glass-panel border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
      {/* Title HUD Header */}
      <div className="absolute top-4 left-4 z-10 flex items-center space-x-2 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/5">
        <Layers className="w-4 h-4 text-blue-400 animate-pulse" />
        <span className="text-xs font-semibold tracking-wider text-slate-200 uppercase digital-font">Digital Twin Headquarters</span>
      </div>

      {/* Control Buttons */}
      <div className="absolute top-4 right-4 z-10 flex items-center space-x-2">
        <button 
          onClick={() => setRotationAngle((prev) => (prev + 45) % 360)}
          className="p-1.5 bg-slate-900/70 hover:bg-blue-600/30 text-slate-300 rounded border border-white/10 transition"
          title="Rotate Floor"
        >
          <RotateCw className="w-4 h-4" />
        </button>
        <button 
          onClick={() => setViewMode((prev) => prev === '3D' ? 'Wireframe' : '3D')}
          className="px-2 py-1 text-[10px] font-bold bg-slate-900/70 hover:bg-blue-600/30 text-slate-300 rounded border border-white/10 transition"
        >
          {viewMode}
        </button>
        <button 
          onClick={() => setShowEmployeeDots((prev) => !prev)}
          className={`px-2 py-1 text-[10px] font-bold rounded border transition ${showEmployeeDots ? 'bg-emerald-600/30 text-emerald-400 border-emerald-500/40' : 'bg-slate-900/70 text-slate-400 border-white/10'}`}
        >
          DOTS
        </button>
      </div>

      {/* Primary Canvas */}
      <canvas 
        ref={canvasRef} 
        width={900} 
        height={400} 
        className="w-full h-full cursor-crosshair"
      />

      {/* Telemetry overlay panel */}
      {hoveredBuilding && (
        <div className="absolute bottom-4 left-4 right-4 z-10 glass-panel border border-blue-500/30 p-3 bg-slate-950/85 backdrop-blur-xl animate-float-hologram flex flex-col md:flex-row justify-between items-start md:items-center space-y-2 md:space-y-0">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping inline-block" />
              <span>{hoveredBuilding.name}</span>
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">{hoveredBuilding.description}</p>
          </div>
          <div className="flex items-center space-x-6 text-[11px] text-slate-300">
            <div>
              <span className="text-slate-500 uppercase block tracking-wider text-[9px]">Custody Head</span>
              <span className="font-semibold text-blue-300">{getBdgTelemetry(hoveredBuilding.id).head}</span>
            </div>
            <div>
              <span className="text-slate-500 uppercase block tracking-wider text-[9px]">Personnel count</span>
              <span className="font-semibold text-emerald-400 flex items-center"><Users className="w-3 h-3 mr-1 inline" /> {getBdgTelemetry(hoveredBuilding.id).employees}</span>
            </div>
            <div>
              <span className="text-slate-500 uppercase block tracking-wider text-[9px]">Assigned Assets</span>
              <span className="font-semibold text-orange-400">{getBdgTelemetry(hoveredBuilding.id).assetsCount} online</span>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Selected Building Specs Panel */}
      {selectedBuilding && !hoveredBuilding && (
        <div className="absolute bottom-4 left-4 z-10 max-w-sm glass-panel border border-emerald-500/30 p-3 bg-slate-950/85 backdrop-blur-xl flex flex-col">
          <div className="flex justify-between items-center mb-1">
            <h4 className="text-xs font-bold text-emerald-400 uppercase digital-font flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1" /> Telemetry Locked
            </h4>
            <button onClick={() => setSelectedBuilding(null)} className="text-[10px] text-slate-500 hover:text-slate-300">DISMISS</button>
          </div>
          <h3 className="text-sm font-bold text-white">{selectedBuilding.name}</h3>
          <p className="text-[10px] text-slate-400 mt-1">{selectedBuilding.description}</p>
          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/5 text-[11px]">
            <div>
              <span className="text-slate-500">Rooms:</span> <span className="text-slate-200">{selectedBuilding.roomCount} zones</span>
            </div>
            <div>
              <span className="text-slate-500">Node ID:</span> <span className="text-slate-200">{selectedBuilding.id}</span>
            </div>
            <div>
              <span className="text-slate-500">Operational Head:</span> <span className="text-slate-200">{getBdgTelemetry(selectedBuilding.id).head}</span>
            </div>
            <div>
              <span className="text-slate-500">Active Assets:</span> <span className="text-emerald-400 font-bold">{getBdgTelemetry(selectedBuilding.id).assetsCount}</span>
            </div>
          </div>
        </div>
      )}

      {/* Corner Coordinates Decal */}
      <div className="absolute bottom-3 right-4 text-[9px] text-slate-600 digital-font pointer-events-none hidden md:block">
        GRID REF: [E{rotationAngle}° / 37.7749 / -122.4194]
      </div>
    </div>
  );
}
