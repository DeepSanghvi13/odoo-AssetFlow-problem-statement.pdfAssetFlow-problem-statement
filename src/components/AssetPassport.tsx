'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAssetStore, Asset, UserRole } from '@/store/useAssetStore';
import { Shield, ShieldAlert, Cpu, Calendar, DollarSign, Activity, FileText, CheckCircle, PenTool, Clipboard, RefreshCw, Send, AlertTriangle } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface AssetPassportProps {
  selectedAssetId?: string;
  onClose?: () => void;
}

export default function AssetPassport({ selectedAssetId, onClose }: AssetPassportProps) {
  const assets = useAssetStore((state) => state.assets);
  const employees = useAssetStore((state) => state.employees);
  const currentUser = useAssetStore((state) => state.currentUser);
  const updateAssetStatus = useAssetStore((state) => state.updateAssetStatus);
  const requestTransfer = useAssetStore((state) => state.requestTransfer);
  const allocateAsset = useAssetStore((state) => state.allocateAsset);
  const returnAsset = useAssetStore((state) => state.returnAsset);
  const addMaintenanceTicket = useAssetStore((state) => state.addMaintenanceTicket);

  const [activeAssetId, setActiveAssetId] = useState(selectedAssetId || assets[0]?.id);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Form states
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [targetEmpId, setTargetEmpId] = useState('');
  const [showAllocateForm, setShowAllocateForm] = useState(false);
  const [allocateEmpId, setAllocateEmpId] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [issueText, setIssueText] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const asset = assets.find((a) => a.id === activeAssetId) || assets[0];

  useEffect(() => {
    if (selectedAssetId) {
      setActiveAssetId(selectedAssetId);
    }
  }, [selectedAssetId]);

  // Vector 3D wireframe mesh drawer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let angleY = 0;
    let angleX = 0.3; // slightly tilted

    // Define 3D vertices based on category
    let vertices: { x: number; y: number; z: number }[] = [];
    let edges: [number, number][] = [];

    if (asset.category === 'Electronics' || !asset.category) {
      // Laptop model vertices
      vertices = [
        // Base plate
        { x: -50, y: 15, z: -35 }, // 0
        { x: 50, y: 15, z: -35 },  // 1
        { x: 45, y: 15, z: 35 },   // 2
        { x: -45, y: 15, z: 35 },  // 3
        // Screen plate (open at 110 degrees)
        { x: -48, y: -45, z: -30 }, // 4
        { x: 48, y: -45, z: -30 },  // 5
        { x: 45, y: 12, z: -34 },   // 6
        { x: -45, y: 12, z: -34 }   // 7
      ];
      edges = [
        [0, 1], [1, 2], [2, 3], [3, 0], // base
        [4, 5], [5, 6], [6, 7], [7, 4], // screen outline
        [0, 7], [1, 6] // hinge
      ];
    } else if (asset.category === 'Vehicles') {
      // Cybertruck prism model
      vertices = [
        { x: -60, y: 10, z: -20 }, // 0
        { x: 60, y: 10, z: -20 },  // 1
        { x: 50, y: 10, z: 20 },   // 2
        { x: -50, y: 10, z: 20 },  // 3
        // Roof
        { x: -20, y: -25, z: -18 }, // 4
        { x: 10, y: -25, z: -18 },  // 5
        { x: 5, y: -25, z: 18 },   // 6
        { x: -15, y: -25, z: 18 }   // 7
      ];
      edges = [
        [0, 1], [1, 2], [2, 3], [3, 0], // bottom chassis
        [4, 5], [5, 6], [6, 7], [7, 4], // roof
        [0, 4], [1, 5], [2, 6], [3, 7]  // pillars
      ];
    } else {
      // General Server/Network box
      vertices = [
        { x: -40, y: -30, z: -30 }, // 0
        { x: 40, y: -30, z: -30 },  // 1
        { x: 40, y: 30, z: -30 },   // 2
        { x: -40, y: 30, z: -30 },  // 3
        { x: -40, y: -30, z: 30 },  // 4
        { x: 40, y: -30, z: 30 },   // 5
        { x: 40, y: 30, z: 30 },    // 6
        { x: -40, y: 30, z: 30 }    // 7
      ];
      edges = [
        [0, 1], [1, 2], [2, 3], [3, 0], // front
        [4, 5], [5, 6], [6, 7], [7, 4], // back
        [0, 4], [1, 5], [2, 6], [3, 7]  // depth lines
      ];
    }

    const render = () => {
      angleY += 0.015;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Project vertices
      const projected = vertices.map((v) => {
        // Rotate Y
        let x1 = v.x * Math.cos(angleY) - v.z * Math.sin(angleY);
        let z1 = v.x * Math.sin(angleY) + v.z * Math.cos(angleY);
        // Rotate X
        let y2 = v.y * Math.cos(angleX) - z1 * Math.sin(angleX);
        let z2 = v.y * Math.sin(angleX) + z1 * Math.cos(angleX);

        // Orthographic projection
        const scaleVal = 180 / (180 + z2); // perspective
        const px = cx + x1 * scaleVal * 1.5;
        const py = cy + y2 * scaleVal * 1.5;
        return { x: px, y: py };
      });

      // Draw wire edges
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#3b82f6';
      ctx.shadowBlur = 10;
      edges.forEach(([start, end]) => {
        ctx.beginPath();
        ctx.moveTo(projected[start].x, projected[start].y);
        ctx.lineTo(projected[end].x, projected[end].y);
        ctx.stroke();
      });
      ctx.shadowBlur = 0; // reset

      // Draw glowing particles / telemetry rings around model
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 30, 80, 25, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Scan HUD overlay line
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
      ctx.lineWidth = 1;
      const scanY = cy + Math.sin(angleY * 2) * 45;
      ctx.beginPath();
      ctx.moveTo(cx - 90, scanY);
      ctx.lineTo(cx + 90, scanY);
      ctx.stroke();

      frameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(frameId);
  }, [asset]);

  // Form handlers
  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const target = employees.find((emp) => emp.id === targetEmpId);
    if (!target) return;
    requestTransfer(asset.id, target.id, target.department);
    setShowTransferForm(false);
  };

  const handleAllocate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = allocateAsset(asset.id, allocateEmpId, returnDate);
    if (!res.success) {
      alert(res.message);
    } else {
      setShowAllocateForm(false);
    }
  };

  const handleMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    addMaintenanceTicket(asset.id, issueText, priority);
    setShowMaintenanceForm(false);
  };

  // Radar Chart stats for Health Score
  const radarData = [
    { subject: 'Reliability', A: asset.healthScore, fullMark: 100 },
    { subject: 'Age Limit', A: Math.max(20, 100 - (new Date().getFullYear() - new Date(asset.purchaseDate).getFullYear()) * 15), fullMark: 100 },
    { subject: 'Condition', A: asset.condition === 'Excellent' ? 100 : asset.condition === 'Good' ? 80 : asset.condition === 'Needs Maintenance' ? 50 : 20, fullMark: 100 },
    { subject: 'Use Cycles', A: 90, fullMark: 100 },
    { subject: 'Maintenance', A: Math.max(30, 100 - (asset.timeline || []).filter((t) => t.action === 'Maintenance').length * 20), fullMark: 100 }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 3D Holographic Viewer & Quick Stats */}
      <div className="lg:col-span-1 flex flex-col space-y-6">
        <div className="relative glass-panel border border-white/5 bg-slate-950/20 p-4 flex flex-col items-center justify-center min-h-[300px] overflow-hidden">
          <div className="absolute top-3 left-3 px-2 py-0.5 bg-blue-500/20 text-blue-400 text-[9px] font-bold tracking-wider rounded uppercase digital-font">
            Custody Twin Projection
          </div>
          <canvas ref={canvasRef} width={280} height={220} className="relative z-10" />
          
          {/* Status Overlay Badge */}
          <div className="mt-4 flex items-center space-x-4">
            <div className="text-center">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider">Health Index</span>
              <span className={`text-xl font-black digital-font ${asset.healthScore > 80 ? 'text-emerald-400' : asset.healthScore > 50 ? 'text-orange-400' : 'text-red-400'}`}>
                {asset.healthScore}%
              </span>
            </div>
            <div className="h-8 w-px bg-white/5" />
            <div className="text-center">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider">System State</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                asset.status === 'Available' ? 'bg-emerald-600/30 text-emerald-400 border border-emerald-500/30' :
                asset.status === 'Allocated' ? 'bg-blue-600/30 text-blue-400 border border-blue-500/30' :
                asset.status === 'Under Maintenance' ? 'bg-orange-600/30 text-orange-400 border border-orange-500/30' :
                'bg-red-600/30 text-red-400 border border-red-500/30'
              }`}>
                {asset.status}
              </span>
            </div>
          </div>
        </div>

        {/* Health Radar Details */}
        <div className="glass-panel border border-white/5 p-4 flex flex-col h-[200px]">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
            <Activity className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Lifecycle Analytics
          </h4>
          <div className="flex-1 w-full text-[9px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={9} />
                <Radar name="Asset Status" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* LinkedIn-Profile-Style Specs & Details */}
      <div className="lg:col-span-2 flex flex-col space-y-6">
        <div className="glass-panel border border-white/5 p-6 bg-slate-950/10 flex flex-col space-y-6">
          {/* Header Identity */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-4 space-y-4 md:space-y-0">
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest digital-font">{asset.tag}</span>
              <h2 className="text-xl font-bold text-white mt-1">{asset.name}</h2>
              <p className="text-xs text-slate-400 flex items-center mt-1">
                <Cpu className="w-3.5 h-3.5 mr-1 text-blue-400" /> Category: {asset.category} • Located at: {asset.location}
              </p>
            </div>
            
            {/* Quick Actions HUD */}
            <div className="flex flex-wrap gap-2">
              {asset.status === 'Available' && (
                <button 
                  onClick={() => { setShowAllocateForm(true); setShowTransferForm(false); setShowMaintenanceForm(false); }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition flex items-center"
                >
                  Allocate Custody
                </button>
              )}
              {asset.status === 'Allocated' && (
                <button 
                  onClick={() => { setShowTransferForm(true); setShowAllocateForm(false); setShowMaintenanceForm(false); }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center"
                >
                  Transfer Custody
                </button>
              )}
              {asset.status !== 'Under Maintenance' && (
                <button 
                  onClick={() => { setShowMaintenanceForm(true); setShowAllocateForm(false); setShowTransferForm(false); }}
                  className="px-3 py-1.5 bg-orange-600/30 hover:bg-orange-600/50 text-orange-400 border border-orange-500/30 rounded-lg text-xs font-bold transition"
                >
                  Report Defect
                </button>
              )}
              {asset.status === 'Allocated' && (
                <button 
                  onClick={() => updateAssetStatus(asset.id, 'Available')}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition"
                >
                  Force Return
                </button>
              )}
            </div>
          </div>

          {/* Inline Action Forms */}
          {showAllocateForm && (
            <form onSubmit={handleAllocate} className="p-3 bg-blue-950/30 border border-blue-500/20 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-blue-300 uppercase tracking-wider">Allocate Asset Custody</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Select Employee</label>
                  <select 
                    value={allocateEmpId} 
                    onChange={(e) => setAllocateEmpId(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-xs text-white"
                  >
                    <option value="">-- Choose Employee --</option>
                    {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.department})</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Return Date Target</label>
                  <input 
                    type="date" 
                    value={returnDate} 
                    onChange={(e) => setReturnDate(e.target.value)} 
                    required
                    className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-xs text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowAllocateForm(false)} className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-300">Cancel</button>
                <button type="submit" className="px-3 py-1 bg-blue-600 text-white rounded text-xs font-semibold">Confirm Allocation</button>
              </div>
            </form>
          )}

          {showTransferForm && (
            <form onSubmit={handleTransfer} className="p-3 bg-emerald-950/30 border border-emerald-500/20 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Initiate Custody Transfer Chain</h4>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Select Recipient Employee</label>
                <select 
                  value={targetEmpId} 
                  onChange={(e) => setTargetEmpId(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-xs text-white"
                >
                  <option value="">-- Choose Custody Target --</option>
                  {employees.filter(e => e.id !== asset.currentHolderId).map((e) => (
                    <option key={e.id} value={e.id}>{e.name} ({e.department} - {e.role})</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowTransferForm(false)} className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-300">Cancel</button>
                <button type="submit" className="px-3 py-1 bg-emerald-600 text-white rounded text-xs font-semibold">Initiate Approval Chain</button>
              </div>
            </form>
          )}

          {showMaintenanceForm && (
            <form onSubmit={handleMaintenance} className="p-3 bg-orange-950/30 border border-orange-500/20 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-orange-300 uppercase tracking-wider">Report Hardware Defect</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className="text-[10px] text-slate-400 block mb-1">Issue Details</label>
                  <textarea 
                    value={issueText}
                    onChange={(e) => setIssueText(e.target.value)}
                    required
                    placeholder="Provide diagnostic logs or visual description..."
                    className="w-full h-16 bg-slate-900 border border-white/10 rounded px-2 py-1 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Urgency Priority</label>
                  <select 
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1 text-xs text-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowMaintenanceForm(false)} className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-300">Cancel</button>
                <button type="submit" className="px-3 py-1 bg-orange-600 text-white rounded text-xs font-semibold">Open Maintenance Ticket</button>
              </div>
            </form>
          )}

          {/* Specifications Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider">Asset Owner</span>
              <span className="text-xs font-bold text-slate-200 mt-1 block">
                {asset.currentHolderId ? employees.find(e => e.id === asset.currentHolderId)?.name : 'Shared Pool'}
              </span>
            </div>
            <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider">Purchase Cost</span>
              <span className="text-xs font-bold text-emerald-400 mt-1 block flex items-center">
                <DollarSign className="w-3.5 h-3.5" /> {asset.purchaseCost.toLocaleString()}
              </span>
            </div>
            <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider">Purchase Date</span>
              <span className="text-xs font-bold text-slate-200 mt-1 block flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1" /> {asset.purchaseDate}
              </span>
            </div>
          </div>

          {/* Spec details lists */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
              <Clipboard className="w-3.5 h-3.5 mr-1 text-blue-400" /> Specifications & Configs
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs bg-slate-900/20 p-3 rounded-xl border border-white/5">
              {Object.entries(asset.specifications || {}).map(([key, val]) => (
                <div key={key} className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-400">{key}</span>
                  <span className="text-slate-200 font-semibold">{val}</span>
                </div>
              ))}
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-slate-400">Condition</span>
                <span className="text-slate-200 font-semibold">{asset.condition}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="text-slate-400">Custodian Chain</span>
                <span className="text-slate-200 font-semibold">{asset.isShared ? 'Shared' : 'Dedicated'}</span>
              </div>
            </div>
          </div>

          {/* Interactive Lifecycle Timeline */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center">
              <Activity className="w-3.5 h-3.5 mr-1 text-orange-400" /> Digital Twin Lifecycle Timeline
            </h4>
            <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-white/10 pl-8">
              {asset.timeline?.map((evt, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-8 top-1.5 w-3 h-3 rounded-full bg-blue-500 border-2 border-slate-900" />
                  <div className="text-[10px] text-slate-500 flex items-center space-x-2">
                    <span>{evt.date}</span>
                    <span>•</span>
                    <span className="text-slate-400">{evt.user}</span>
                  </div>
                  <h5 className="text-xs font-bold text-slate-200 mt-0.5">{evt.action}</h5>
                  {evt.details && <p className="text-[11px] text-slate-400 mt-0.5">{evt.details}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
