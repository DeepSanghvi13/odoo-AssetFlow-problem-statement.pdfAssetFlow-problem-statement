'use client';

import React, { useState } from 'react';
import { useAssetStore, Asset } from '@/store/useAssetStore';
import { PlusCircle, Cpu, Calendar, DollarSign, MapPin, Hash, CheckCircle, Tag, HardDrive } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AssetRegistrationFormProps {
  onCancel: () => void;
  onSuccess: (assetId: string) => void;
}

export default function AssetRegistrationForm({ onCancel, onSuccess }: AssetRegistrationFormProps) {
  const addAsset = useAssetStore((state) => state.addAsset);
  const categories = useAssetStore((state) => state.categories);
  const departments = useAssetStore((state) => state.departments);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || '');
  const [serialNumber, setSerialNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [purchaseCost, setPurchaseCost] = useState('');
  const [condition, setCondition] = useState<Asset['condition']>('Excellent');
  const [location, setLocation] = useState('');
  const [department, setDepartment] = useState(departments[0]?.name || '');
  const [isShared, setIsShared] = useState(false);
  const [specifications, setSpecifications] = useState<Record<string, string>>({});

  const selectedCategory = categories.find((c) => c.name === category);

  const handleSpecChange = (fieldName: string, value: string) => {
    setSpecifications((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !category || !serialNumber || !purchaseDate || !purchaseCost || !location || !department) {
      alert('Please fill in all required fields.');
      return;
    }

    addAsset({
      name,
      category,
      serialNumber,
      purchaseDate,
      purchaseCost: Number(purchaseCost),
      condition,
      location,
      department,
      status: 'Available',
      isShared,
      specifications,
    });

    confetti({ particleCount: 50, spread: 60, colors: ['#3b82f6', '#10b981'] });
    
    // We don't have the exact ID returned because addAsset is void in store, 
    // but the store generates one (e.g. AF-XXX). We just call onSuccess.
    onSuccess('new');
  };

  return (
    <div className="glass-panel border border-blue-500/20 bg-slate-950/40 p-6 space-y-6">
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center">
            <PlusCircle className="w-5 h-5 mr-2 text-blue-400" />
            Asset Registration Gateway
          </h2>
          <p className="text-xs text-slate-400 mt-1">Register new hardware into the digital twin ledger.</p>
        </div>
        <button onClick={onCancel} className="text-xs text-slate-500 hover:text-slate-300 font-bold uppercase tracking-widest">
          Cancel & Close
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2">Core Identity</h3>
            
            <div>
              <label className="text-[10px] text-slate-400 block mb-1 flex items-center"><HardDrive className="w-3 h-3 mr-1"/> Asset Name / Model</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. MacBook Pro M3"
                required
                className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 flex items-center"><Tag className="w-3 h-3 mr-1"/> Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
                >
                  <option value="">-- Select --</option>
                  {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 flex items-center"><Hash className="w-3 h-3 mr-1"/> Serial Number</label>
                <input
                  type="text"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  placeholder="e.g. SN-12345"
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 flex items-center"><Calendar className="w-3 h-3 mr-1"/> Acquisition Date</label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 flex items-center"><DollarSign className="w-3 h-3 mr-1"/> Purchase Cost</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={purchaseCost}
                  onChange={(e) => setPurchaseCost(e.target.value)}
                  placeholder="e.g. 1500"
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
                />
              </div>
            </div>
          </div>

          {/* Allocation & Deployment */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2">Deployment Specs</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Owning Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
                >
                  <option value="">-- Select --</option>
                  {departments.filter(d => d.status === 'Active').map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 flex items-center"><MapPin className="w-3 h-3 mr-1"/> Physical Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. HQ Floor 4"
                  required
                  className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Initial Condition</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as any)}
                  className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Needs Maintenance">Needs Maintenance</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Custody Model</label>
                <div className="flex items-center space-x-2 mt-2">
                  <input
                    type="checkbox"
                    id="isShared"
                    checked={isShared}
                    onChange={(e) => setIsShared(e.target.checked)}
                    className="w-4 h-4 rounded border-white/10 bg-slate-900 text-blue-500 focus:ring-blue-500"
                  />
                  <label htmlFor="isShared" className="text-xs text-slate-300">Shared/Bookable Resource</label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Custom Fields based on Category */}
        {selectedCategory && selectedCategory.customFields.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-white/5">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center">
              <Cpu className="w-4 h-4 mr-1" /> Template Specific Configs ({selectedCategory.name})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {selectedCategory.customFields.map((field) => (
                <div key={field.name}>
                  <label className="text-[10px] text-slate-400 block mb-1">{field.name}</label>
                  <input
                    type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                    value={specifications[field.name] || ''}
                    onChange={(e) => handleSpecChange(field.name, e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none transition"
                    placeholder={`Enter ${field.name}`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-white/5 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs uppercase tracking-widest flex items-center transition shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)]"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Initialize Digital Twin
          </button>
        </div>
      </form>
    </div>
  );
}
