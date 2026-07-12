'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Network, Search, ShieldCheck, LineChart, Layers, HelpCircle } from 'lucide-react';

interface ServiceItem {
  icon: any;
  title: string;
  desc: string;
  metric: string;
  details: string;
}

export default function ServicesPage() {
  const services: ServiceItem[] = [
    {
      icon: Layers,
      title: 'Digital Twin Architectures',
      desc: 'Formulate accurate 3D CAD meshes mapping meeting office nodes and physical hardware registries.',
      metric: 'Real-time synchronization',
      details: 'Visual-based indoor sensor map configurations matching employee locations.'
    },
    {
      icon: Search,
      title: 'Optical HUD Scanners',
      desc: 'Embed physical QR code asset tag stickers linking details directly onto employee digital dashboards.',
      metric: '0.1s Scan verification',
      details: 'Instant details display, checkout logging, and transfer request submissions.'
    },
    {
      icon: Network,
      title: 'Cloud ERP Connectors',
      desc: 'Synchronize assets profiles, logs, and allocation schedules across remote servers and offline fallback local stores.',
      metric: 'ISO 27001 Certified encryption',
      details: 'Secure JSON-based endpoints with JWT authentications and role-based clearance permissions.'
    },
    {
      icon: LineChart,
      title: 'Predictive Calibrations AI',
      desc: 'Evaluates wear indices, purchase logs, and status history to predict device breakdowns before they occur.',
      metric: '92% Maintenance accuracy',
      details: 'Predictive calibrations timeline builder, automated Kanban ticket schedules, and cost savings.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-12 relative z-10">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block">Enterprise Integrations</span>
        <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider digital-font">
          Digital Twin Services
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Unlock high-fidelity 3D modeling and predictive intelligence services configured for your organization fleet.
        </p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {services.map((ser, sIdx) => {
          const Icon = ser.icon;
          return (
            <motion.div
              key={sIdx}
              className="glass-panel border border-white/5 p-6 rounded-2xl relative overflow-hidden group hover:border-blue-500/20 transition-all duration-300"
              whileHover={{ scale: 1.01 }}
            >
              {/* Corner Glowing Point */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/10 to-transparent pointer-events-none" />

              <div className="flex items-start space-x-4">
                <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-blue-400 group-hover:text-emerald-400 transition-colors duration-300">
                  <Icon className="w-5 h-5" />
                </div>

                <div className="space-y-3.5 flex-1">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider digital-font">{ser.title}</h3>
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-extrabold">{ser.metric}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    {ser.desc}
                  </p>
                  <div className="p-3 bg-slate-950/40 border border-white/3 rounded-xl">
                    <span className="text-[8px] text-slate-500 uppercase tracking-wider block font-bold">Standard deliverable</span>
                    <p className="text-slate-300 text-[10px] leading-relaxed mt-1">{ser.details}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
