'use client';

import React, { useState } from 'react';
import { useAssetStore, DashboardWidget, Asset } from '@/store/useAssetStore';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { 
  Sparkles, CheckCircle, Database, ShieldAlert, AlertTriangle, 
  Settings, Check, BookOpen, ToggleLeft, ArrowRightLeft, FileCheck, Hammer, HelpCircle, X, PlusCircle
} from 'lucide-react';
import OfficeMap3D from './OfficeMap3D';
import JarvisOrb from './JarvisOrb';
import BookingCalendar from './BookingCalendar';
import AssetPassport from './AssetPassport';
import AssetRegistrationForm from './AssetRegistrationForm';
import QRScanner from './QRScanner';
import MaintenanceKanban from './MaintenanceKanban';
import ExtraModules from './ExtraModules';
import confetti from 'canvas-confetti';

interface DashboardViewProps {
  activeTab: string;
}

export default function DashboardView({ activeTab }: DashboardViewProps) {
  const assets = useAssetStore((state) => state.assets);
  const bookings = useAssetStore((state) => state.bookings);
  const tickets = useAssetStore((state) => state.maintenanceTickets);
  const transfers = useAssetStore((state) => state.transfers);
  const widgets = useAssetStore((state) => state.widgets);
  const saveWidgetLayout = useAssetStore((state) => state.saveWidgetLayout);
  const addLog = useAssetStore((state) => state.addLog);

  const [editLayoutMode, setEditLayoutMode] = useState(false);
  const [selectedAssetForPassport, setSelectedAssetForPassport] = useState<string | undefined>(undefined);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  // Quick Stats Calculators
  const totalAssets = assets.length;
  const allocated = assets.filter((a) => a.status === 'Allocated').length;
  const available = assets.filter((a) => a.status === 'Available').length;
  const maintenance = assets.filter((a) => a.status === 'Under Maintenance').length;
  const lost = assets.filter((a) => a.status === 'Lost').length;

  const todayStr = new Date().toISOString().split('T')[0];
  const overdueAssets = assets.filter((a) => {
    if (a.status !== 'Allocated' || !a.expectedReturnDate) return false;
    return a.expectedReturnDate < todayStr;
  });
  const upcomingReturns = assets.filter((a) => {
    if (a.status !== 'Allocated' || !a.expectedReturnDate) return false;
    return a.expectedReturnDate >= todayStr;
  });
  const maintenanceToday = tickets.filter((t) => t.status !== 'Resolved').length;
  const activeBookings = bookings.filter((b) => b.status !== 'Cancelled').length;
  const pendingTransfers = transfers.filter((t) => t.status === 'Requested' || t.status === 'Dept Head Approved').length;

  // Pie chart categories count
  const pieData = Object.entries(
    assets.reduce((acc, a) => {
      acc[a.category] = (acc[a.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const COLORS = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6'];

  // Area chart timeline details (mock utilization weeks)
  const chartData = [
    { name: 'Week 1', Engineering: 35, Research: 15, Marketing: 20 },
    { name: 'Week 2', Engineering: 45, Research: 25, Marketing: 30 },
    { name: 'Week 3', Engineering: 60, Research: 50, Marketing: 40 },
    { name: 'Week 4', Engineering: 70, Research: 60, Marketing: 45 },
    { name: 'Week 5', Engineering: 89, Research: 75, Marketing: 55 }
  ];

  // Grid widget layout handlers
  const handleToggleWidget = (id: string) => {
    const updated = widgets.map((w) => w.id === id ? { ...w, visible: !w.visible } : w);
    saveWidgetLayout(updated);
  };

  const handleResizeWidget = (id: string, dir: 'wider' | 'narrower') => {
    const updated = widgets.map((w) => {
      if (w.id === id) {
        const newW = dir === 'wider' ? Math.min(12, w.w + 2) : Math.max(4, w.w - 2);
        return { ...w, w: newW };
      }
      return w;
    });
    saveWidgetLayout(updated);
    addLog('Widget Resized', `Adjusted column grid size for ${id}`);
  };

  // Safe Widget Render mapper
  const renderWidgetContent = (id: string) => {
    switch (id) {
      case 'kpi-summary':
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Assets Available', val: available, color: 'text-cyan-400 border-l-cyan-500', desc: 'Ready pool for check out' },
              { label: 'Assets Allocated', val: allocated, color: 'text-blue-400 border-l-blue-500', desc: 'Currently assigned' },
              { label: 'Maintenance Today', val: maintenanceToday, color: 'text-orange-400 border-l-orange-500', desc: 'Active repair tickets' },
              { label: 'Active Bookings', val: activeBookings, color: 'text-emerald-400 border-l-emerald-500', desc: 'Resource reservations' },
              { label: 'Pending Transfers', val: pendingTransfers, color: 'text-purple-400 border-l-purple-500', desc: 'Awaiting clearance' },
              { label: 'Upcoming Returns', val: upcomingReturns.length, color: 'text-indigo-400 border-l-indigo-500', desc: 'Upcoming return targets' }
            ].map((kpi, kIdx) => (
              <div key={kIdx} className={`p-3 bg-slate-900/40 rounded-xl border-l-2 ${kpi.color} flex flex-col justify-between border border-white/5`}>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest block">{kpi.label}</span>
                <span className="text-2xl font-black digital-font mt-2 block">{kpi.val}</span>
                <span className="text-[9px] text-slate-500 mt-1 block leading-normal">{kpi.desc}</span>
              </div>
            ))}
          </div>
        );

      case 'map-3d':
        return <OfficeMap3D />;

      case 'ai-assistant':
        return <JarvisOrb />;

      case 'analytics-charts':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
            {/* Area chart */}
            <div className="h-[180px] text-[10px]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Utilization Intensity</span>
              <ResponsiveContainer width="100%" height="90%">
                <AreaChart data={chartData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                  <YAxis stroke="#64748b" fontSize={9} />
                  <Tooltip contentStyle={{ background: '#090d1f', border: '1px solid #1e293b' }} />
                  <Area type="monotone" dataKey="Engineering" stroke="#3b82f6" fill="rgba(59, 130, 246, 0.15)" />
                  <Area type="monotone" dataKey="Research" stroke="#10b981" fill="rgba(16, 185, 129, 0.15)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Donut chart */}
            <div className="h-[180px] flex flex-col justify-between text-[10px]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Categories Ledger</span>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="90%">
                  <PieChart>
                    <Pie data={pieData} innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2 text-[9px]">
                {pieData.map((d, idx) => (
                  <div key={d.name} className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-slate-400">{d.name} ({d.value})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'maintenance-widget':
        return (
          <div className="flex flex-col space-y-2 h-full overflow-y-auto">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Active Repairs Queue</span>
            {tickets.filter(t => t.status !== 'Resolved').slice(0, 3).map((ticket) => (
              <div key={ticket.id} className="p-2.5 bg-slate-900/60 border border-white/5 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <h5 className="font-bold text-slate-200">Asset {ticket.assetId}</h5>
                  <p className="text-[10px] text-slate-500 leading-normal mt-0.5 truncate max-w-[200px]">{ticket.issue}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                  ticket.priority === 'High' ? 'bg-red-500/20 text-red-400 border border-red-500/25' : 'bg-orange-500/20 text-orange-400 border border-orange-500/25'
                }`}>
                  {ticket.priority}
                </span>
              </div>
            ))}
            {tickets.filter(t => t.status !== 'Resolved').length === 0 && (
              <div className="text-[10px] text-slate-600 italic py-6 text-center">No active repair tickets logged</div>
            )}
          </div>
        );

      default:
        return <div>Unknown Widget component</div>;
    }
  };

  // Main navigation hub mapping tab routes
  if (activeTab === 'dashboard') {
    return (
      <div className="space-y-6">
        
        {/* Dynamic AI Summary Alert banner */}
        <div className="glass-panel border border-blue-500/20 p-4 bg-slate-950/40 backdrop-blur-xl flex flex-col md:flex-row justify-between items-start md:items-center space-y-3 md:space-y-0">
          <div className="flex items-start space-x-3">
            <Sparkles className="w-5 h-5 text-blue-400 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider digital-font">Holographic System Diagnostics</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                AI daily debrief: {allocated} devices assigned to Engineering nodes. {available} assets in pool. {bookings.filter(b => b.status === 'Ongoing').length} meeting space reservations ongoing. No core warnings active.
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 self-end md:self-auto">
            {/* Grid layout unlocker */}
            <button
              onClick={() => setEditLayoutMode(!editLayoutMode)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition flex items-center space-x-1.5 ${
                editLayoutMode ? 'bg-orange-600/30 text-orange-400 border-orange-500/40 animate-pulse' : 'bg-slate-900 border-white/10 text-slate-400'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{editLayoutMode ? 'Lock HUD Grid' : 'Customize HUD'}</span>
            </button>
          </div>
        </div>

        {/* Overdue Returns Alert Panel */}
        {overdueAssets.length > 0 && (
          <div className="glass-panel border border-red-500/20 p-4 bg-red-950/15 backdrop-blur-xl flex flex-col space-y-2">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider digital-font">OVERDUE ASSET CUSTODY WARNING</h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  The following assets have exceeded their Expected Return Date. Operational clearance is required.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {overdueAssets.map((asset) => (
                <div key={asset.id} className="p-2.5 bg-slate-950/50 border border-red-500/10 rounded-lg flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-200 block">{asset.name} [{asset.id}]</span>
                    <span className="text-[10px] text-slate-500 block">Expected: {asset.expectedReturnDate}</span>
                  </div>
                  <span className="px-1.5 py-0.5 bg-red-500/20 text-red-400 font-extrabold uppercase rounded text-[9px]">OVERDUE</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic Drag Layout Matrix */}
        <div className="grid grid-cols-12 gap-6">
          {widgets.filter((w) => w.visible).map((widget) => (
            <div 
              key={widget.id} 
              className={`glass-panel border border-white/5 p-4 flex flex-col transition-all relative overflow-hidden ${
                widget.w === 12 ? 'col-span-12' : widget.w === 8 ? 'col-span-12 lg:col-span-8' : widget.w === 6 ? 'col-span-12 md:col-span-6' : 'col-span-12 lg:col-span-4'
              } ${editLayoutMode ? 'dragging-widget border-dashed' : ''}`}
            >
              {/* Widget header handles for layouts customization */}
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{widget.title}</span>
                {editLayoutMode && (
                  <div className="flex items-center space-x-1.5 z-10">
                    <button 
                      onClick={() => handleResizeWidget(widget.id, 'narrower')} 
                      className="px-1.5 py-0.5 bg-slate-800 text-[10px] text-slate-300 rounded font-bold hover:bg-slate-700"
                      title="Narrower width"
                    >
                      -
                    </button>
                    <button 
                      onClick={() => handleResizeWidget(widget.id, 'wider')} 
                      className="px-1.5 py-0.5 bg-slate-800 text-[10px] text-slate-300 rounded font-bold hover:bg-slate-700"
                      title="Wider width"
                    >
                      +
                    </button>
                    <button 
                      onClick={() => handleToggleWidget(widget.id)} 
                      className="p-0.5 hover:bg-red-950 text-red-500 rounded"
                      title="Hide widget"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Render dynamic content */}
              <div className="flex-1">
                {renderWidgetContent(widget.id)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Route submodules mappings based on tab clicks
  if (activeTab === 'assets') {
    return (
      <div className="space-y-6">
        {/* Fast selector dropdown for assets registry */}
        <div className="flex justify-between items-center bg-slate-950/20 p-4 glass-panel border border-white/5">
          <div>
            <h2 className="text-base font-bold text-white uppercase tracking-wider">Device passport registers</h2>
            <p className="text-xs text-slate-400">View detailed telemetries and warranty ledgers.</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Scannable Assets:</span>
              <select
                value={selectedAssetForPassport}
                onChange={(e) => {
                  setSelectedAssetForPassport(e.target.value);
                  setShowRegistrationForm(false);
                }}
                className="bg-slate-900 border border-white/10 text-slate-300 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none"
              >
                {assets.map((a) => <option key={a.id} value={a.id}>{a.id} - {a.name} ({a.category})</option>)}
              </select>
            </div>
            {!showRegistrationForm && (
              <button
                onClick={() => setShowRegistrationForm(true)}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Register Asset</span>
              </button>
            )}
          </div>
        </div>

        {showRegistrationForm ? (
          <AssetRegistrationForm 
            onCancel={() => setShowRegistrationForm(false)} 
            onSuccess={(newAssetId) => {
              setShowRegistrationForm(false);
            }} 
          />
        ) : (
          <AssetPassport selectedAssetId={selectedAssetForPassport} />
        )}
        
        {/* Embedded QR opt-in simulator scanner */}
        {!showRegistrationForm && (
          <div className="pt-6 border-t border-white/5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Optic Scan Gateway</h3>
            <QRScanner onAssetScanned={(id) => {
              setSelectedAssetForPassport(id);
              setShowRegistrationForm(false);
            }} />
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'bookings') {
    return <BookingCalendar />;
  }

  if (activeTab === 'kanban') {
    return <MaintenanceKanban />;
  }

  if (activeTab === 'extra') {
    return <ExtraModules />;
  }

  return <div>Component tab route not recognized</div>;
}
