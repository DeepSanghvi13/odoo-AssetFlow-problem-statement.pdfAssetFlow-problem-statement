'use client';

import React, { useState } from 'react';
import { useAssetStore, Employee, Department, AssetCategory, AuditCycle, ActivityLog } from '@/store/useAssetStore';
import { Users, Layers, Tag, ShieldCheck, Download, Calendar, Activity, AlertTriangle, Shield, Check, UserCheck, Star, Trash2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ExtraModules() {
  const [activeTab, setActiveTab] = useState<'org' | 'audit' | 'reports' | 'logs' | 'badges'>('org');

  return (
    <div className="flex flex-col space-y-6">
      {/* Sub tabs shell header */}
      <div className="flex border-b border-white/5 space-x-4">
        {[
          { id: 'org', label: 'Organization Control', icon: Users },
          { id: 'audit', label: 'Asset Audit Cycles', icon: ShieldCheck },
          { id: 'reports', label: 'Reports Generator', icon: Download },
          { id: 'logs', label: 'Activity Ledger', icon: Activity },
          { id: 'badges', label: 'Operator Badges', icon: Star }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`flex items-center space-x-1.5 pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
                activeTab === t.id ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Render sub components */}
      {activeTab === 'org' && <OrgSetupTab />}
      {activeTab === 'audit' && <AuditTab />}
      {activeTab === 'reports' && <ReportsTab />}
      {activeTab === 'logs' && <LogsTab />}
      {activeTab === 'badges' && <BadgesTab />}
    </div>
  );
}

// ----------------------------------------------------
// 1. ORGANIZATION SETUP TAB
// ----------------------------------------------------
function OrgSetupTab() {
  const [orgSubTab, setOrgSubTab] = useState<'depts' | 'directory' | 'cats'>('depts');

  const employees = useAssetStore((state) => state.employees);
  const departments = useAssetStore((state) => state.departments);
  const categories = useAssetStore((state) => state.categories);

  const addDepartment = useAssetStore((state) => state.addDepartment);
  const deactivateDepartment = useAssetStore((state) => state.deactivateDepartment);
  const promoteEmployee = useAssetStore((state) => state.promoteEmployee);
  const deactivateEmployee = useAssetStore((state) => state.deactivateEmployee);
  const addCategory = useAssetStore((state) => state.addCategory);

  // Department Form
  const [deptName, setDeptName] = useState('');
  const [deptHead, setDeptHead] = useState('');
  const [deptParent, setDeptParent] = useState('');

  // Category Form
  const [catName, setCatName] = useState('');
  const [fieldName, setFieldName] = useState('');
  const [fieldType, setFieldType] = useState<'text' | 'number' | 'date'>('text');
  const [fields, setFields] = useState<{ name: string; type: 'text' | 'number' | 'date' }[]>([]);

  const handleCreateDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName || !deptHead) return;
    addDepartment(deptName, deptHead, deptParent || undefined);
    setDeptName('');
    setDeptHead('');
    setDeptParent('');
  };

  const handleAddField = () => {
    if (!fieldName.trim()) return;
    setFields([...fields, { name: fieldName, type: fieldType }]);
    setFieldName('');
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) return;
    addCategory(catName, fields);
    setCatName('');
    setFields([]);
  };

  return (
    <div className="space-y-6">
      {/* Sub switches */}
      <div className="flex space-x-2">
        {['depts', 'directory', 'cats'].map((sub) => (
          <button
            key={sub}
            onClick={() => setOrgSubTab(sub as any)}
            className={`px-3 py-1 text-[10px] font-bold rounded-lg border transition uppercase ${
              orgSubTab === sub ? 'bg-blue-600/30 text-blue-400 border-blue-500/40' : 'bg-slate-900/60 text-slate-500 border-white/5'
            }`}
          >
            {sub === 'depts' ? 'Departments Tree' : sub === 'directory' ? 'Employee Roster' : 'Asset Templates'}
          </button>
        ))}
      </div>

      {orgSubTab === 'depts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Dept creation */}
          <form onSubmit={handleCreateDept} className="glass-panel border border-white/5 p-4 space-y-4 h-fit">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Configure New Division</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Division Name</label>
                <input
                  type="text"
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  required
                  placeholder="e.g. Cyber Security Labs"
                  className="w-full bg-slate-900 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Operational Custodian Head</label>
                <select
                  value={deptHead}
                  onChange={(e) => setDeptHead(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="">-- Choose Head --</option>
                  {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.role})</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Parent Hierarchy Division</label>
                <select
                  value={deptParent}
                  onChange={(e) => setDeptParent(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="">None (Top Level)</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" className="w-full py-1.5 bg-blue-600 text-white font-bold rounded text-xs">Create Division</button>
          </form>

          {/* Dept tree grid */}
          <div className="lg:col-span-2 glass-panel border border-white/5 p-4 flex flex-col space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Division Hierarchy Tree</h3>
            <div className="space-y-3 relative pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
              {departments.filter(d => d.status === 'Active').map((dept) => {
                const parentName = departments.find(d => d.id === dept.parentId)?.name || 'Executive Node';
                const headName = employees.find(e => e.id === dept.headId)?.name || 'Vacant';
                
                return (
                  <div key={dept.id} className="relative bg-slate-900/40 border border-white/5 p-3 rounded-lg flex justify-between items-center text-xs">
                    <span className="absolute -left-6 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-500" />
                    <div>
                      <h4 className="font-bold text-slate-200">{dept.name}</h4>
                      <p className="text-[10px] text-slate-500">Report line: {parentName} • Custodian: {headName}</p>
                    </div>
                    <button
                      onClick={() => deactivateDepartment(dept.id)}
                      className="text-slate-500 hover:text-red-400 transition"
                      title="Deactivate Division"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {orgSubTab === 'directory' && (
        <div className="glass-panel border border-white/5 p-4 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-slate-500 uppercase tracking-widest text-[9px]">
                <th className="py-2.5 px-3">Identity</th>
                <th className="py-2.5 px-3">Primary Email</th>
                <th className="py-2.5 px-3">Division</th>
                <th className="py-2.5 px-3">Security Clear Role</th>
                <th className="py-2.5 px-3">State</th>
                <th className="py-2.5 px-3 text-right">Overrides</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id} className="border-b border-white/5 text-slate-300 hover:bg-slate-900/20 transition">
                  <td className="py-3 px-3 font-bold text-slate-200">{emp.name}</td>
                  <td className="py-3 px-3">{emp.email}</td>
                  <td className="py-3 px-3 text-slate-400">{emp.department}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      emp.role === 'Admin' ? 'bg-red-500/20 text-red-400' :
                      emp.role === 'Asset Manager' ? 'bg-blue-500/20 text-blue-400' :
                      emp.role === 'Department Head' ? 'bg-purple-500/20 text-purple-400' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {emp.role}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`w-2 h-2 rounded-full inline-block mr-1.5 ${emp.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    <span>{emp.status}</span>
                  </td>
                  <td className="py-3 px-3 text-right flex justify-end space-x-1.5">
                    {emp.role === 'Employee' && (
                      <>
                        <button
                          onClick={() => promoteEmployee(emp.id, 'Asset Manager')}
                          className="px-2 py-0.5 bg-blue-600/30 text-blue-400 border border-blue-500/20 rounded text-[9px] font-bold hover:bg-blue-600/50 transition"
                        >
                          Promote Manager
                        </button>
                        <button
                          onClick={() => promoteEmployee(emp.id, 'Department Head')}
                          className="px-2 py-0.5 bg-purple-600/30 text-purple-400 border border-purple-500/20 rounded text-[9px] font-bold hover:bg-purple-600/50 transition"
                        >
                          Promote Head
                        </button>
                      </>
                    )}
                    {emp.status === 'Active' && emp.role !== 'Admin' && (
                      <button
                        onClick={() => deactivateEmployee(emp.id)}
                        className="px-2 py-0.5 bg-red-600/20 text-red-400 border border-red-500/20 rounded text-[9px] font-bold hover:bg-red-600/40 transition"
                      >
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {orgSubTab === 'cats' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create category template */}
          <form onSubmit={handleCreateCategory} className="glass-panel border border-white/5 p-4 space-y-4 h-fit">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Add Custom Asset Template</h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Template Category Name</label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  required
                  placeholder="e.g. Heavy Drones"
                  className="w-full bg-slate-900 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>

              {/* Dynamic Field Adder */}
              <div className="p-3 bg-slate-900/60 rounded-xl border border-white/5 space-y-2">
                <h4 className="text-[9px] font-extrabold uppercase text-slate-400">Dynamic Spec Custom Fields</h4>
                
                <div className="flex space-x-1">
                  <input
                    type="text"
                    value={fieldName}
                    onChange={(e) => setFieldName(e.target.value)}
                    placeholder="Field name"
                    className="flex-1 bg-slate-950 border border-white/10 rounded px-2 py-1 text-xs text-white"
                  />
                  <select
                    value={fieldType}
                    onChange={(e) => setFieldType(e.target.value as any)}
                    className="bg-slate-950 border border-white/10 rounded text-[10px] text-slate-300 px-1"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="date">Date</option>
                  </select>
                  <button 
                    type="button" 
                    onClick={handleAddField}
                    className="px-2 bg-blue-600 hover:bg-blue-500 rounded text-xs font-bold text-white"
                  >
                    +
                  </button>
                </div>

                {/* Fields List Preview */}
                <div className="space-y-1 pt-1.5 border-t border-white/5 max-h-[80px] overflow-y-auto">
                  {fields.map((f, idx) => (
                    <div key={idx} className="flex justify-between text-[10px] text-slate-400">
                      <span>{f.name}</span>
                      <span className="text-blue-400 font-bold uppercase">{f.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <button type="submit" className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-xs">
              Save Template
            </button>
          </form>

          {/* Templates list preview */}
          <div className="lg:col-span-2 glass-panel border border-white/5 p-4 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Custom Templates</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat) => (
                <div key={cat.id} className="p-3 bg-slate-900/40 border border-white/5 rounded-xl text-xs space-y-2">
                  <h4 className="font-bold text-slate-200 flex items-center space-x-1">
                    <Tag className="w-3.5 h-3.5 text-blue-400" />
                    <span>{cat.name}</span>
                  </h4>
                  <div className="space-y-1 text-[10px] text-slate-400 pl-4">
                    {cat.customFields.map((f, fIdx) => (
                      <div key={fIdx} className="flex justify-between">
                        <span>• {f.name}</span>
                        <span className="text-slate-600 font-bold uppercase">{f.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// 2. AUDIT MANAGEMENT TAB
// ----------------------------------------------------
function AuditTab() {
  const audits = useAssetStore((state) => state.audits);
  const assets = useAssetStore((state) => state.assets);
  const departments = useAssetStore((state) => state.departments);
  const createAudit = useAssetStore((state) => state.createAudit);
  const updateAuditChecklist = useAssetStore((state) => state.updateAuditChecklist);
  const closeAudit = useAssetStore((state) => state.closeAudit);

  // Form states
  const [deptName, setDeptName] = useState('');
  const [location, setLocation] = useState('');
  const [auditorName, setAuditorName] = useState('');
  const [showCycleForm, setShowCycleForm] = useState(false);

  const handleLaunchAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName || !location || !auditorName) return;

    // Grab all assets in target department
    const deptAssets = assets.filter((a) => a.department === deptName).map((a) => a.id);
    if (deptAssets.length === 0) {
      alert(`No active assets found in division: ${deptName}. Cannot audit empty sets.`);
      return;
    }

    createAudit(deptName, location, [auditorName], deptAssets);
    setDeptName('');
    setLocation('');
    setAuditorName('');
    setShowCycleForm(false);
  };

  const getCheckedPercentage = (aud: AuditCycle) => {
    const list = Object.values(aud.checklist);
    const checked = list.filter((s) => s !== 'Unchecked').length;
    return Math.round((checked / list.length) * 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Inventory Audits</h3>
          <p className="text-[10px] text-slate-500">Run security verifications against asset locations.</p>
        </div>
        <button
          onClick={() => setShowCycleForm(!showCycleForm)}
          className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition"
        >
          Initialize Verification Sweep
        </button>
      </div>

      {showCycleForm && (
        <form onSubmit={handleLaunchAudit} className="glass-panel border border-white/5 p-4 max-w-xl space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center">
            <Shield className="w-4 h-4 mr-1 text-blue-400" /> Start Audit Cycle
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Target Department</label>
              <select
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                required
                className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
              >
                <option value="">-- Choose Dept --</option>
                {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Location Zone</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                placeholder="e.g. HQ Floor 3"
                className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Auditor Identity</label>
              <input
                type="text"
                value={auditorName}
                onChange={(e) => setAuditorName(e.target.value)}
                required
                placeholder="Auditor Name"
                className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-xs">
            Deploy Auditors
          </button>
        </form>
      )}

      {/* Active audits progress list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {audits.map((aud) => {
          const pct = getCheckedPercentage(aud);
          return (
            <div key={aud.id} className="glass-panel border border-white/5 p-4 bg-slate-950/20 flex flex-col space-y-4 text-xs">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] text-slate-500 font-mono block">AUDIT ID: {aud.id}</span>
                  <h4 className="font-bold text-slate-200 mt-0.5">{aud.department} Division Sweep</h4>
                  <p className="text-[10px] text-slate-400">Location: {aud.location} • Assigned: {aud.auditors.join(', ')}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                  aud.status === 'Open' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20' : 'bg-slate-800 text-slate-500 border border-white/5'
                }`}>
                  {aud.status}
                </span>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                  <span>Audit completion index</span>
                  <span className="font-bold text-slate-300">{pct}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${pct}%` }} />
                </div>
              </div>

              {/* Checklist details if open */}
              {aud.status === 'Open' && (
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Asset Checklist:</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {Object.entries(aud.checklist).map(([assetId, status]) => (
                      <div key={assetId} className="flex justify-between items-center p-1.5 bg-slate-900/60 rounded border border-white/5">
                        <span className="font-mono text-slate-300">{assetId}</span>
                        <div className="flex space-x-1">
                          {['Verified', 'Missing', 'Damaged'].map((st) => (
                            <button
                              key={st}
                              onClick={() => updateAuditChecklist(aud.id, assetId, st as any)}
                              className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase transition ${
                                status === st 
                                  ? st === 'Verified' ? 'bg-emerald-600 text-white' : st === 'Missing' ? 'bg-red-600 text-white' : 'bg-orange-600 text-white'
                                  : 'bg-slate-950 text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Close Audit button */}
                  {pct === 100 && (
                    <button
                      onClick={() => {
                        closeAudit(aud.id);
                        confetti({ particleCount: 30, spread: 45, colors: ['#22c55e'] });
                      }}
                      className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs transition"
                    >
                      Verify and Close Audit Cycle
                    </button>
                  )}
                </div>
              )}

              {/* Closed discrepancies report */}
              {aud.status === 'Closed' && (
                <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 space-y-1">
                  <span className="font-bold text-slate-300 uppercase block tracking-wider">Discrepancy Report:</span>
                  {aud.discrepancies.length === 0 ? (
                    <p className="text-emerald-400 flex items-center"><Check className="w-3.5 h-3.5 mr-1" /> 100% compliance. Perfect audit verified.</p>
                  ) : (
                    aud.discrepancies.map((disc, dIdx) => (
                      <p key={dIdx} className="text-red-400 flex items-center"><AlertTriangle className="w-3.5 h-3.5 mr-1" /> {disc}</p>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// 3. REPORTS & DOWNLOADS TAB
// ----------------------------------------------------
function ReportsTab() {
  const assets = useAssetStore((state) => state.assets);
  const bookings = useAssetStore((state) => state.bookings);
  const tickets = useAssetStore((state) => state.maintenanceTickets);

  const [exportType, setExportType] = useState<'utilization' | 'maintenance' | 'bookings'>('utilization');

  // Real client-side CSV generator download
  const handleExportCSV = () => {
    let headers = '';
    let rows: string[][] = [];
    let filename = '';

    if (exportType === 'utilization') {
      filename = 'assetflow-utilization-report.csv';
      headers = 'AssetID,AssetName,Category,Status,HolderID,Department,HealthScore,PurchaseCost\n';
      rows = assets.map((a) => [
        a.id,
        a.name.replace(/,/g, ''),
        a.category,
        a.status,
        a.currentHolderId || 'Shared Pool',
        a.department,
        a.healthScore.toString(),
        a.purchaseCost.toString()
      ]);
    } else if (exportType === 'maintenance') {
      filename = 'assetflow-maintenance-report.csv';
      headers = 'TicketID,AssetID,FaultDescription,Status,Priority,Technician,DateRaised\n';
      rows = tickets.map((t) => [
        t.id,
        t.assetId,
        t.issue.replace(/,/g, ''),
        t.status,
        t.priority,
        t.technician || 'Unassigned',
        t.dateRaised
      ]);
    } else {
      filename = 'assetflow-resource-bookings.csv';
      headers = 'BookingID,ResourceID,ResourceName,BookedBy,StartTime,EndTime,Status\n';
      rows = bookings.map((b) => [
        b.id,
        b.resourceId,
        b.resourceName.replace(/,/g, ''),
        b.bookedBy,
        b.start,
        b.end,
        b.status
      ]);
    }

    const csvContent = headers + rows.map((e) => e.join(',')).join('\n');
    
    // Create download trigger
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    confetti({ particleCount: 30, spread: 45, colors: ['#3b82f6'] });
  };

  return (
    <div className="glass-panel border border-white/5 p-5 bg-slate-950/20 max-w-xl space-y-4">
      <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center">
        <Download className="w-4 h-4 mr-1.5 text-blue-400" /> Export System Metrics Report
      </h3>
      <p className="text-xs text-slate-400">Generate structured ledger reports. Downloads compile locally as formatted CSV sheets.</p>

      <div className="space-y-3">
        <label className="text-[10px] text-slate-400 block mb-1">Select Report Category</label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'utilization', label: 'Asset Ledger' },
            { id: 'maintenance', label: 'Repairs Log' },
            { id: 'bookings', label: 'Resource Bookings' }
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setExportType(cat.id as any)}
              className={`py-2 rounded-lg text-xs font-bold border transition ${
                exportType === cat.id ? 'bg-blue-600/30 border-blue-500 text-blue-300' : 'bg-slate-900 border-white/5 text-slate-500'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleExportCSV}
        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5"
      >
        <Download className="w-4 h-4" />
        <span>Compile and Download CSV Report</span>
      </button>
    </div>
  );
}

// ----------------------------------------------------
// 4. ACTIVITY LEDGER TAB
// ----------------------------------------------------
function LogsTab() {
  const logs = useAssetStore((state) => state.logs);

  return (
    <div className="glass-panel border border-white/5 p-4 flex flex-col space-y-3">
      <div className="flex justify-between items-center pb-2 border-b border-white/5">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center">
          <Activity className="w-4 h-4 mr-1.5 text-emerald-400" /> Audit Ledger & Activity Log
        </h3>
        <span className="text-[9px] text-slate-500 font-mono">Real-time Stream: 192.168.*</span>
      </div>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
        {logs.map((log) => (
          <div key={log.id} className="p-2.5 bg-slate-900/40 border border-white/5 rounded-lg text-xs relative overflow-hidden">
            {/* Header row */}
            <div className="flex justify-between items-start text-[9px] text-slate-500 font-mono">
              <div className="flex items-center space-x-2">
                <span className="text-blue-400 font-bold">{log.user} ({log.role})</span>
                <span>•</span>
                <span>{log.date} {log.time}</span>
              </div>
              <span className="text-slate-600">{log.ip}</span>
            </div>
            
            <h4 className="font-bold text-slate-200 mt-1">{log.action}</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">{log.details}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// 5. OPERATOR BADGES / GAMIFICATION TAB
// ----------------------------------------------------
function BadgesTab() {
  const employees = useAssetStore((state) => state.employees);

  const badgeTemplates = [
    { name: 'Fastest Auditor', desc: 'Completed a full department inventory sweep under 2 minutes.', icon: ShieldCheck, color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    { name: 'Top Asset Manager', desc: 'Custodian of over 10 active hardware profiles with 95%+ health.', icon: UserCheck, color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    { name: 'Zero Lost Assets', desc: 'Maintained 100% compliance across quarterly audit sweeps.', icon: ShieldCheck, color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
    { name: 'Most Active Employee', desc: 'Registered over 20 shared resource bookings in 30 days.', icon: Star, color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {badgeTemplates.map((badge, idx) => {
        const owners = employees.filter((e) => e.badges?.includes(badge.name));
        const Icon = badge.icon;
        
        return (
          <div key={idx} className="glass-panel border border-white/5 p-4 bg-slate-950/20 flex space-x-4 items-start text-xs">
            <div className={`p-2.5 rounded-xl border ${badge.color} shrink-0`}>
              <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1 space-y-1">
              <h4 className="font-bold text-slate-200 text-sm">{badge.name}</h4>
              <p className="text-[11px] text-slate-400 leading-normal">{badge.desc}</p>
              
              <div className="pt-2 border-t border-white/5 mt-2">
                <span className="text-[9px] text-slate-500 uppercase block tracking-wider">Earned By:</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {owners.length === 0 ? (
                    <span className="text-[10px] text-slate-600 italic">None yet</span>
                  ) : (
                    owners.map((o) => (
                      <span key={o.id} className="px-1.5 py-0.5 bg-slate-900 text-slate-300 rounded border border-white/5 text-[9px] font-bold">
                        {o.name}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
