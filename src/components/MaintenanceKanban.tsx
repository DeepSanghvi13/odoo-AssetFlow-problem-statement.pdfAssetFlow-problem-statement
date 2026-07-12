'use client';

import React, { useState } from 'react';
import { useAssetStore, MaintenanceTicket } from '@/store/useAssetStore';
import { Plus, ArrowRight, UserPlus, CheckCircle, ShieldAlert, AlertTriangle, Layers } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function MaintenanceKanban() {
  const tickets = useAssetStore((state) => state.maintenanceTickets);
  const assets = useAssetStore((state) => state.assets);
  const updateMaintenanceStatus = useAssetStore((state) => state.updateMaintenanceStatus);
  const addMaintenanceTicket = useAssetStore((state) => state.addMaintenanceTicket);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [assetId, setAssetId] = useState('');
  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  // Technician list for assignment
  const technicians = ['Marcus Aurelius', 'Nikola Tesla', 'Alan Turing', 'Ada Lovelace'];

  const columns: { id: MaintenanceTicket['status']; title: string; color: string }[] = [
    { id: 'Pending', title: 'Pending Audit', color: 'border-t-slate-500 text-slate-400' },
    { id: 'Approved', title: 'Approved Tasks', color: 'border-t-blue-500 text-blue-400' },
    { id: 'Assigned', title: 'Assigned tech', color: 'border-t-purple-500 text-purple-400' },
    { id: 'In Progress', title: 'In Progress', color: 'border-t-orange-500 text-orange-400' },
    { id: 'Resolved', title: 'Resolved', color: 'border-t-emerald-500 text-emerald-400' }
  ];

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetId || !issue.trim()) return;

    addMaintenanceTicket(assetId, issue, priority);
    setAssetId('');
    setIssue('');
    setShowForm(false);
    confetti({ particleCount: 30, spread: 45, colors: ['#f97316', '#ef4444'] });
  };

  const getPriorityColor = (pr: string) => {
    if (pr === 'High') return 'bg-red-500/20 text-red-400 border border-red-500/30';
    if (pr === 'Medium') return 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
    return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
  };

  const getAssetName = (aId: string) => {
    return assets.find(a => a.id === aId)?.name || 'Unknown Asset';
  };

  return (
    <div className="flex flex-col space-y-6">
      {/* Header Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center">
            <Layers className="w-5 h-5 mr-2 text-orange-400 animate-pulse" /> Maintenance Pipeline Portal
          </h2>
          <p className="text-xs text-slate-400">Track and dispatch device repairs across active zones.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1"
        >
          <Plus className="w-4 h-4" />
          <span>Report Malfunction</span>
        </button>
      </div>

      {/* Malfunction Creation Form */}
      {showForm && (
        <form onSubmit={handleCreateTicket} className="glass-panel border border-orange-500/30 bg-slate-950/40 p-4 max-w-xl space-y-4">
          <h3 className="text-xs font-bold text-orange-400 uppercase tracking-widest flex items-center">
            <AlertTriangle className="w-4 h-4 mr-1.5" /> Initialize Hardware Repair Request
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Select Defective Asset</label>
              <select
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
                required
                className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
              >
                <option value="">-- Choose Asset --</option>
                {assets.map((a) => <option key={a.id} value={a.id}>{a.id} - {a.name} ({a.status})</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Priority Urgency</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Urgency</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-[10px] text-slate-400 block mb-1">Describe Fault Anomalies</label>
              <textarea
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                required
                placeholder="Diagnostic descriptions, error codes, noise thresholds..."
                className="w-full h-16 bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-300">Cancel</button>
            <button type="submit" className="px-3 py-1 bg-orange-600 text-white rounded text-xs font-semibold">Dispatch Request</button>
          </div>
        </form>
      )}

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {columns.map((col) => {
          const colTickets = tickets.filter((t) => t.status === col.id);
          
          return (
            <div 
              key={col.id} 
              className={`glass-panel border-t-2 ${col.color} bg-slate-950/20 p-3 min-h-[300px] flex flex-col space-y-3`}
            >
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-[11px] font-bold uppercase tracking-wider digital-font">{col.title}</span>
                <span className="px-1.5 py-0.5 bg-slate-800 text-slate-400 text-[10px] rounded font-bold">{colTickets.length}</span>
              </div>

              <div className="flex-1 flex flex-col space-y-3 overflow-y-auto">
                {colTickets.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-[10px] text-slate-700 italic border border-dashed border-white/5 rounded-xl py-6">
                    Empty Zone
                  </div>
                ) : (
                  colTickets.map((t) => (
                    <div 
                      key={t.id}
                      className="p-3 bg-slate-900/60 border border-white/5 rounded-xl flex flex-col space-y-2.5 hover:border-slate-700 transition relative overflow-hidden"
                    >
                      {/* Priority tag */}
                      <div className="flex justify-between items-center">
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase ${getPriorityColor(t.priority)}`}>
                          {t.priority}
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono">{t.assetId}</span>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{getAssetName(t.assetId)}</h4>
                        <p className="text-[10px] text-slate-400 mt-1 leading-normal line-clamp-2">{t.issue}</p>
                      </div>

                      {t.technician && (
                        <div className="text-[9px] text-slate-500 border-t border-white/5 pt-1.5 flex justify-between items-center">
                          <span>Technician:</span>
                          <span className="text-slate-300 font-bold">{t.technician}</span>
                        </div>
                      )}

                      {/* Action Triggers based on Columns */}
                      <div className="pt-2 border-t border-white/5 flex justify-end gap-1.5">
                        {col.id === 'Pending' && (
                          <button
                            onClick={() => updateMaintenanceStatus(t.id, 'Approved')}
                            className="px-2 py-0.5 bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded text-[9px] font-bold hover:bg-blue-600/50 transition flex items-center"
                          >
                            Approve <ArrowRight className="w-2.5 h-2.5 ml-1" />
                          </button>
                        )}

                        {col.id === 'Approved' && (
                          <div className="flex items-center space-x-1 w-full">
                            <select
                              onChange={(e) => {
                                if (e.target.value) {
                                  updateMaintenanceStatus(t.id, 'Assigned', e.target.value);
                                }
                              }}
                              className="w-full bg-slate-950 border border-white/10 text-slate-400 text-[9px] px-1 py-0.5 rounded"
                            >
                              <option value="">-- Assign Tech --</option>
                              {technicians.map((tech) => <option key={tech} value={tech}>{tech}</option>)}
                            </select>
                          </div>
                        )}

                        {col.id === 'Assigned' && (
                          <button
                            onClick={() => updateMaintenanceStatus(t.id, 'In Progress')}
                            className="px-2 py-0.5 bg-purple-600/30 text-purple-400 border border-purple-500/30 rounded text-[9px] font-bold hover:bg-purple-600/50 transition flex items-center"
                          >
                            Start Work <ArrowRight className="w-2.5 h-2.5 ml-1" />
                          </button>
                        )}

                        {col.id === 'In Progress' && (
                          <button
                            onClick={() => {
                              updateMaintenanceStatus(t.id, 'Resolved');
                              confetti({ particleCount: 20, spread: 30, colors: ['#10b981'] });
                            }}
                            className="px-2 py-0.5 bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded text-[9px] font-bold hover:bg-emerald-600/50 transition flex items-center"
                          >
                            Resolve <CheckCircle className="w-2.5 h-2.5 ml-1" />
                          </button>
                        )}

                        {col.id === 'Resolved' && (
                          <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-wider flex items-center">
                            Resolved
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
