'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Send, Bot, Sparkles, Terminal, Volume2, ShieldAlert } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Message {
  sender: 'user' | 'jarvis';
  text: string;
  time: string;
}

export default function JarvisOrb() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'jarvis', text: 'Diagnostics completed. AssetFlow AI Core online. How may I assist you today, Director?', time: new Date().toLocaleTimeString() }
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [isOrbActive, setIsOrbActive] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioWaveRef = useRef<HTMLCanvasElement>(null);

  const assets = useAssetStore((state) => state.assets);
  const employees = useAssetStore((state) => state.employees);
  const bookings = useAssetStore((state) => state.bookings);
  const addLog = useAssetStore((state) => state.addLog);
  const allocateAsset = useAssetStore((state) => state.allocateAsset);
  const addMaintenanceTicket = useAssetStore((state) => state.addMaintenanceTicket);

  // Animate the Holographic Orb Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let time = 0;
    
    // Orb particles
    const particleCount = 45;
    const particles = Array.from({ length: particleCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 40 + Math.random() * 25,
      speed: 0.01 + Math.random() * 0.02,
      size: 1 + Math.random() * 2,
      depth: Math.random()
    }));

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Draw outer glowing ring
      ctx.strokeStyle = isOrbActive ? 'rgba(16, 185, 129, 0.25)' : 'rgba(59, 130, 246, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 60 + Math.sin(time) * 3, 0, Math.PI * 2);
      ctx.stroke();

      // Draw secondary orbital ring
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
      ctx.beginPath();
      ctx.arc(cx, cy, 75 + Math.cos(time * 0.5) * 5, time * 0.5, time * 0.5 + Math.PI * 1.5);
      ctx.stroke();

      // Draw particle system inside orb
      particles.forEach((p, idx) => {
        p.angle += p.speed * (isOrbActive ? 2.5 : 1);
        const radiusOffset = Math.sin(time + idx) * 4;
        const x = cx + Math.cos(p.angle) * (p.radius + radiusOffset);
        const y = cy + Math.sin(p.angle) * (p.radius + radiusOffset);

        // Core dynamic color
        const glowColor = isOrbActive
          ? `rgba(16, 185, 129, ${0.4 + p.depth * 0.6})`
          : `rgba(59, 130, 246, ${0.4 + p.depth * 0.6})`;

        ctx.fillStyle = glowColor;
        ctx.shadowColor = isOrbActive ? 'rgba(16, 185, 129, 0.8)' : 'rgba(59, 130, 246, 0.8)';
        ctx.shadowBlur = isOrbActive ? 8 : 4;
        
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Core sphere gradient
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 35);
      if (isOrbActive) {
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.9)');
        grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.4)');
        grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      } else {
        grad.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
        grad.addColorStop(0.5, 'rgba(99, 102, 241, 0.3)');
        grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 35, 0, Math.PI * 2);
      ctx.fill();

      frameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(frameId);
  }, [isOrbActive]);

  // Audio wave visualizer (when speaking)
  useEffect(() => {
    if (!isRecording) return;
    const canvas = audioWaveRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let step = 0;

    const renderWave = () => {
      step += 0.15;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();

      for (let i = 0; i < canvas.width; i++) {
        // Multi-sine wave generation simulating micro volume fluctuations
        const amp = 15 * Math.sin(step * 0.5) * Math.sin(i * 0.05);
        const y = canvas.height / 2 + amp * Math.sin(i * 0.08 + step);
        if (i === 0) ctx.moveTo(i, y);
        else ctx.lineTo(i, y);
      }
      ctx.stroke();

      frameId = requestAnimationFrame(renderWave);
    };

    renderWave();
    return () => cancelAnimationFrame(frameId);
  }, [isRecording]);

  // Smart Query Interpreter
  const handleAskJarvis = (text: string) => {
    if (!text.trim()) return;
    
    setIsOrbActive(true);
    const userMsg: Message = { sender: 'user', text, time: new Date().toLocaleTimeString() };
    setMessages((prev) => [...prev, userMsg]);
    setQuery('');

    // Simulate thinking delay
    setTimeout(() => {
      let reply = '';
      const normalized = text.toLowerCase();

      if (normalized.includes('laptop af-100') || normalized.includes('where is laptop')) {
        const laptop = assets.find((a) => a.id === 'AF-100');
        if (laptop) {
          const holder = employees.find((e) => e.id === laptop.currentHolderId);
          reply = `Laptop AF-100 (${laptop.name}) is currently allocated to ${holder?.name || 'Unknown'} in the ${laptop.department} department. Location logged: ${laptop.location}. Current Health Score: ${laptop.healthScore}%.`;
        } else {
          reply = `Laptop AF-100 was not found in the active digital twin index.`;
        }
      } else if (normalized.includes('printer px-200') || normalized.includes('who owns printer')) {
        const printer = assets.find((a) => a.id === 'PX-200');
        if (printer) {
          reply = `The ${printer.name} (PX-200) is located in ${printer.location} (${printer.department}). It is currently marked ${printer.status}.`;
        }
      } else if (normalized.includes('overdue') || normalized.includes('overdue assets')) {
        const underMaintenance = assets.filter((a) => a.status === 'Under Maintenance');
        reply = `Scanning asset states... Verified ${underMaintenance.length} assets requiring review: ` + 
                underMaintenance.map((a) => `${a.name} (${a.id}) [Score: ${a.healthScore}%]`).join(', ');
      } else if (normalized.includes('maintenance') || normalized.includes('highest maintenance')) {
        reply = `R&D Lab 1/Research department has the highest maintenance intensity with 3D printer calibrations. Financial exposure: $6,500 replacement value.`;
      } else if (normalized.includes('meeting room') || normalized.includes('available meeting rooms')) {
        const roomA = bookings.find((b) => b.resourceId === 'meeting-room-a' && b.status === 'Ongoing');
        reply = `Holographic space survey complete. 'VisionOS Conference Room A' is AVAILABLE. (Note: Next booking at 2:00 PM by Alex Rivera). Executive Boardroom is vacant.`;
      } else if (normalized.includes('audit summary') || normalized.includes('generate audit')) {
        reply = `Diagnostics summary: Audit cycle completed for the Engineering Department. 5 assets verified, 0 discrepancies, 100% compliance. Next sweep scheduled in 14 days.`;
      } else if (normalized.includes('allocate laptop') || normalized.includes('allocate to alex')) {
        // Trigger actual Zustand state update!
        const res = allocateAsset('NW-600', 'emp-4', '2026-08-12');
        if (res.success) {
          reply = `Override accepted. Core Router NW-600 has been allocated to Alex Rivera (Engineering). Assets ledger updated in real-time.`;
          confetti({ particleCount: 60, spread: 60, colors: ['#3b82f6', '#10b981'] });
        } else {
          reply = `Allocation failed: ${res.message}`;
        }
      } else if (normalized.includes('raise maintenance') || normalized.includes('fix cybertruck')) {
        addMaintenanceTicket('VH-400', 'Suspension alignment diagnostics', 'High');
        reply = `Ticket registered. Tesla Cybertruck (VH-400) status updated to 'Under Maintenance'. Technician dispatched.`;
      } else {
        reply = `Query processed. I have scanned the company digital twin. No explicit anomalies detected for "${text}". Let me know if you need to run deep-scan diagnostics.`;
      }

      setMessages((prev) => [...prev, { sender: 'jarvis', text: reply, time: new Date().toLocaleTimeString() }]);
      setIsOrbActive(false);
      addLog('AI Orb Query', `JARVIS responded to: "${text}"`);
    }, 1200);
  };

  // Simulate speaking command input
  const startRecordingSim = () => {
    if (isRecording) {
      setIsRecording(false);
      // Mock command recognized after stopping
      const presets = [
        'Where is Laptop AF-100?',
        'Show overdue assets.',
        'Who owns Printer PX-200?',
        'Allocate Laptop to Alex.',
        'Show available meeting rooms.'
      ];
      const randomCmd = presets[Math.floor(Math.random() * presets.length)];
      handleAskJarvis(randomCmd);
    } else {
      setIsRecording(true);
      setIsOrbActive(true);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Orb Center Visualizer */}
      <div className="flex-1 flex flex-col items-center justify-center relative min-h-[180px] p-4 glass-panel border border-white/5 bg-slate-950/20 rounded-2xl overflow-hidden">
        {/* Glowing holographic meshes in background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.06),transparent_70%)] pointer-events-none" />

        {/* The Animated Canvas Orb */}
        <canvas 
          ref={canvasRef} 
          width={180} 
          height={180} 
          className="relative z-10 cursor-pointer animate-float-hologram"
          onClick={() => setIsOrbActive(!isOrbActive)}
        />

        {/* Audio Wave Visualizer Overlay */}
        {isRecording && (
          <div className="absolute bottom-3 left-0 right-0 flex flex-col items-center z-10">
            <canvas ref={audioWaveRef} width={200} height={40} className="opacity-80" />
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mt-1 animate-pulse digital-font">JARVIS LISTENING...</span>
          </div>
        )}

        {!isRecording && (
          <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-2 digital-font flex items-center space-x-1">
            <Volume2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Voice Core Idle</span>
          </div>
        )}
      </div>

      {/* Message Output Thread */}
      <div className="h-[150px] overflow-y-auto space-y-2 p-2 border border-white/5 bg-slate-950/40 rounded-xl">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`p-2 rounded-lg border text-xs max-w-[90%] ${msg.sender === 'user' ? 'ml-auto bg-blue-600/20 border-blue-500/30 text-blue-200' : 'bg-slate-900/60 border-white/5 text-slate-300'}`}
            >
              <div className="flex items-center space-x-1.5 mb-0.5 text-[9px] text-slate-500">
                {msg.sender === 'jarvis' ? <Bot className="w-3 h-3 text-emerald-400" /> : <Terminal className="w-3 h-3 text-blue-400" />}
                <span>{msg.sender === 'jarvis' ? 'JARVIS OS v5.2' : 'DIRECTOR'}</span>
                <span>•</span>
                <span>{msg.time}</span>
              </div>
              <p className="leading-relaxed">{msg.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* HUD Preset Command Chips */}
      <div className="flex flex-wrap gap-1">
        {['Where is Laptop AF-100?', 'Show overdue assets', 'Available rooms', 'Allocate Laptop to Alex'].map((cmd) => (
          <button
            key={cmd}
            onClick={() => handleAskJarvis(cmd)}
            className="text-[9px] px-2 py-1 bg-slate-900/60 border border-white/5 hover:border-blue-500/40 hover:bg-blue-900/20 text-slate-400 hover:text-slate-200 rounded transition"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <div className="flex items-center space-x-2">
        <button
          onClick={startRecordingSim}
          className={`p-2.5 rounded-xl border transition ${isRecording ? 'bg-red-600/30 border-red-500 text-red-400 animate-pulse' : 'bg-slate-900/60 border-white/10 text-slate-400 hover:text-slate-200'}`}
          title="Toggle Voice Commands"
        >
          <Mic className="w-4 h-4" />
        </button>
        
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskJarvis(query)}
            placeholder="Address JARVIS command portal..."
            className="w-full text-xs bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2.5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
          />
          <button
            onClick={() => handleAskJarvis(query)}
            className="absolute right-2.5 top-2.5 text-slate-500 hover:text-blue-400 transition"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
