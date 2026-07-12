'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, HelpCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PricingTier {
  id: string;
  name: string;
  priceMonthly: number;
  priceAnnually: number;
  desc: string;
  features: string[];
  recommended: boolean;
  ctaText: string;
}

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('annually');

  const tiers: PricingTier[] = [
    {
      id: 'tier-starter',
      name: 'Starter Gateway',
      priceMonthly: 89,
      priceAnnually: 69,
      desc: 'Ideal for small offices setting up basic asset tags and local space allocations.',
      features: ['Up to 500 Indexed Assets', 'Standard QR barcode stickers generation', 'Resource bookings scheduler', 'Local offline PWA browser cache'],
      recommended: false,
      ctaText: 'Launch Starter Trial'
    },
    {
      id: 'tier-pro',
      name: 'Professional HUD',
      priceMonthly: 189,
      priceAnnually: 149,
      desc: 'Configured for expanding companies with multiple divisions and repairs pipelines.',
      features: ['Up to 5,000 Indexed Assets', 'Kanban maintenance workflows routing', 'Cross-department transfers approvals chain', 'Automated audit cycles discrepancy checkers'],
      recommended: true,
      ctaText: 'Launch Pro Trial'
    },
    {
      id: 'tier-enterprise',
      name: 'AI Enterprise Command',
      priceMonthly: 399,
      priceAnnually: 319,
      desc: 'Full-scale machine intelligence, prediction models, and live Digital Twins.',
      features: ['Unlimited Indexed Assets', 'JARVIS AI Chatbot & Natural Language briefs', 'Predictive breakdowns and calibration scheduling', 'Isometric 3D Digital Twin layouts configurations'],
      recommended: false,
      ctaText: 'Access Enterprise Command'
    }
  ];

  const handlePurchase = (tierName: string) => {
    confetti({ particleCount: 80, spread: 60, colors: ['#3b82f6', '#10b981'] });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-12 relative z-10">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="text-[10px] font-black uppercase text-blue-400 tracking-widest block">Licensing Protocols</span>
        <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider digital-font">
          Transparent Operations Plans
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Scale your diagnostics access nodes as your hardware fleet expands. No hidden charges.
        </p>

        {/* Toggle Billing Cycle */}
        <div className="inline-flex items-center bg-slate-900 border border-white/5 rounded-xl p-1 mt-4">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition ${
              billingCycle === 'monthly' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Monthly Base
          </button>
          <button
            onClick={() => setBillingCycle('annually')}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition flex items-center space-x-1 ${
              billingCycle === 'annually' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span>Annually</span>
            <span className="px-1 bg-emerald-500/20 text-emerald-400 text-[8px] rounded">Save 20%</span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {tiers.map((tier) => {
          const price = billingCycle === 'annually' ? tier.priceAnnually : tier.priceMonthly;
          return (
            <motion.div
              key={tier.id}
              className={`glass-panel border p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                tier.recommended 
                  ? 'border-blue-500/35 shadow-[0_0_30px_rgba(59,130,246,0.1)]' 
                  : 'border-white/5'
              }`}
              whileHover={{ y: -5 }}
            >
              {/* Highlight Ribbon */}
              {tier.recommended && (
                <div className="absolute top-2 right-4 px-2 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/25 rounded text-[8px] font-extrabold uppercase tracking-widest">
                  Highly Recommended
                </div>
              )}

              {/* Tier Name & Description */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 digital-font">{tier.name}</h3>
                  <div className="flex items-baseline space-x-1.5 mt-2">
                    <span className="text-3xl font-black text-white digital-font">${price}</span>
                    <span className="text-slate-500 text-[10px]">/ node month</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed mt-2">{tier.desc}</p>
                </div>

                {/* Features List */}
                <div className="space-y-3 pt-4 border-t border-white/5">
                  <span className="text-[8px] text-slate-500 font-extrabold uppercase tracking-widest block">Core Access Bounds</span>
                  <ul className="space-y-2.5">
                    {tier.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start space-x-2 text-[10px] text-slate-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Purchase button CTA */}
              <div className="pt-6 mt-6 border-t border-white/5">
                <button
                  onClick={() => handlePurchase(tier.name)}
                  className={`w-full py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-widest flex items-center justify-center space-x-2 transition ${
                    tier.recommended
                      ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'
                      : 'bg-slate-900 border border-white/10 hover:border-blue-500/35 text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{tier.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
