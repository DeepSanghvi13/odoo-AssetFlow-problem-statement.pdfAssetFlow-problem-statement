'use client';

import React, { useState } from 'react';
import { useAssetStore, ResourceBooking } from '@/store/useAssetStore';
import { Calendar, Clock, Video, Car, Layers, AlertCircle, Plus, Check, CheckCircle, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BookingCalendar() {
  const bookings = useAssetStore((state) => state.bookings);
  const addBooking = useAssetStore((state) => state.addBooking);
  const cancelBooking = useAssetStore((state) => state.cancelBooking);
  const currentUser = useAssetStore((state) => state.currentUser);

  // Form states
  const [resourceId, setResourceId] = useState('meeting-room-a');
  const [resourceName, setResourceName] = useState('VisionOS Conference Room A');
  const [date, setDate] = useState('2026-07-12');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:30');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Hours list for schedule grid
  const hours = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

  const resources = [
    { id: 'meeting-room-a', name: 'VisionOS Conference Room A', type: 'room' },
    { id: 'PX-200', name: 'Nebula 3D Holographic Printer', type: 'printer' },
    { id: 'VH-400', name: 'Tesla Cybertruck VH-400', type: 'vehicle' },
    { id: 'PJ-500', name: 'HoloLens Laser Projector', type: 'projector' }
  ];

  const handleResourceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const rId = e.target.value;
    setResourceId(rId);
    const rName = resources.find((r) => r.id === rId)?.name || '';
    setResourceName(rName);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const startISO = `${date}T${startTime}:00.000Z`;
    const endISO = `${date}T${endTime}:00.000Z`;

    const res = addBooking({
      resourceId,
      resourceName,
      bookedBy: currentUser.name,
      start: startISO,
      end: endISO
    });

    if (!res.success) {
      setErrorMsg(res.error || 'Overlap error');
    } else {
      setSuccessMsg('Reservation successfully locked!');
      confetti({ particleCount: 40, spread: 50, colors: ['#10b981', '#3b82f6'] });
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  // Weekly Heatmap grid representation (Monday - Friday vs hours)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const heatmapData = [
    [0.1, 0.3, 0.8, 0.9, 0.4, 0.2, 0.1, 0.3, 0.2, 0.1], // Mon
    [0.2, 0.5, 0.7, 0.8, 0.9, 0.6, 0.3, 0.4, 0.3, 0.1], // Tue
    [0.3, 0.8, 0.9, 0.9, 0.8, 0.7, 0.4, 0.5, 0.4, 0.2], // Wed
    [0.2, 0.4, 0.6, 0.8, 0.7, 0.5, 0.3, 0.6, 0.5, 0.1], // Thu
    [0.4, 0.6, 0.7, 0.5, 0.4, 0.3, 0.2, 0.2, 0.1, 0.0]  // Fri
  ];

  // Helper to resolve heat color
  const getHeatColor = (val: number) => {
    if (val < 0.2) return 'bg-slate-900/40 border border-white/5';
    if (val < 0.5) return 'bg-blue-600/20 border border-blue-500/20 text-blue-400';
    if (val < 0.8) return 'bg-emerald-600/30 border border-emerald-500/30 text-emerald-400';
    return 'bg-orange-600/40 border border-orange-500/40 text-orange-400 animate-pulse';
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Schedule Creator & Active Bookings */}
      <div className="xl:col-span-1 flex flex-col space-y-6">
        <form onSubmit={handleBookingSubmit} className="glass-panel border border-white/5 p-4 flex flex-col space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center">
            <Plus className="w-4 h-4 mr-1.5 text-blue-400" /> Book Resource Gateway
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Select Hardware/Space</label>
              <select 
                value={resourceId} 
                onChange={handleResourceChange}
                className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
              >
                {resources.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Reservation Date</label>
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Start Time</label>
                <select 
                  value={startTime} 
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                >
                  {hours.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">End Time</label>
                <select 
                  value={endTime} 
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded px-2 py-1.5 text-xs text-white"
                >
                  {hours.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 bg-red-950/30 border border-red-500/20 text-red-400 text-xs rounded-lg flex items-start space-x-1.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-2.5 bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg flex items-center space-x-1.5">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition">
            Register Reservation Block
          </button>
        </form>

        {/* Dynamic Occupancy Alerts */}
        <div className="glass-panel border border-white/5 p-4 flex flex-col space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center">
            <Clock className="w-4 h-4 mr-1 text-emerald-400" /> Active Occupancy Feed
          </h4>
          <div className="space-y-2">
            {bookings.filter(b => b.status !== 'Cancelled').map((b) => (
              <div key={b.id} className="p-2.5 bg-slate-900/60 border border-white/5 rounded-lg flex justify-between items-center text-xs">
                <div>
                  <h5 className="font-bold text-slate-200">{b.resourceName}</h5>
                  <p className="text-[10px] text-slate-500">
                    Booked by {b.bookedBy} • {new Date(b.start).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(b.end).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </p>
                </div>
                <button 
                  onClick={() => cancelBooking(b.id)}
                  className="p-1 hover:bg-red-900/20 text-slate-500 hover:text-red-400 rounded transition"
                  title="Cancel Booking"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hourly Schedule Visualizer & Weekly Heatmap */}
      <div className="xl:col-span-2 flex flex-col space-y-6">
        {/* Hourly block line representation */}
        <div className="glass-panel border border-white/5 p-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center">
            <Calendar className="w-4 h-4 mr-1 text-blue-400" /> Timeline Gantt View
          </h3>
          <div className="space-y-3">
            {resources.map((res) => {
              const resBookings = bookings.filter((b) => b.resourceId === res.id && b.status !== 'Cancelled');
              
              return (
                <div key={res.id} className="flex items-center space-x-3 bg-slate-900/30 p-2.5 rounded-lg border border-white/5">
                  <div className="w-32 shrink-0">
                    <span className="text-[11px] font-bold text-slate-300 block truncate">{res.name}</span>
                    <span className="text-[9px] text-slate-500 uppercase">{res.type}</span>
                  </div>
                  
                  {/* Hours block bar */}
                  <div className="flex-1 grid grid-cols-10 gap-1 h-8 relative">
                    {hours.map((h, hIdx) => {
                      // Check if this hour overlaps with any booking
                      const isBooked = resBookings.some((b) => {
                        const bStart = new Date(b.start).getHours();
                        const bEnd = new Date(b.end).getHours();
                        const currHour = parseInt(h.split(':')[0]);
                        return currHour >= bStart && currHour < bEnd;
                      });

                      return (
                        <div 
                          key={hIdx} 
                          className={`rounded border text-[9px] flex items-center justify-center font-bold tracking-tighter ${
                            isBooked ? 'bg-red-600/30 border-red-500/40 text-red-300' : 'bg-slate-950/40 border-white/5 text-slate-600'
                          }`}
                          title={`${h} - ${isBooked ? 'Occupied' : 'Vacant'}`}
                        >
                          {h.split(':')[0]}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Heatmap Intensity */}
        <div className="glass-panel border border-white/5 p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center">
              <Layers className="w-4 h-4 mr-1 text-orange-400" /> Weekly Peak Usage Heatmap
            </h3>
            <span className="text-[9px] text-slate-500">M-F, 9AM - 6PM</span>
          </div>

          <div className="flex flex-col space-y-2">
            {days.map((d, dIdx) => (
              <div key={d} className="flex items-center space-x-2">
                <span className="w-8 text-[10px] text-slate-500 font-bold uppercase">{d}</span>
                <div className="flex-1 grid grid-cols-10 gap-1.5 h-6">
                  {heatmapData[dIdx].map((val, hIdx) => (
                    <div 
                      key={hIdx} 
                      className={`rounded ${getHeatColor(val)}`}
                      title={`Intensity: ${Math.round(val * 100)}%`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Color Legend Decal */}
          <div className="flex items-center justify-end space-x-4 mt-3 pt-3 border-t border-white/5 text-[9px] text-slate-500">
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded bg-slate-900/40 border border-white/5" />
              <span>Idle</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded bg-blue-600/20 border border-blue-500/20" />
              <span>Light</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded bg-emerald-600/30 border border-emerald-500/30" />
              <span>Moderate</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded bg-orange-600/40 border border-orange-500/40" />
              <span>Peak Peak</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
