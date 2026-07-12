'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAssetStore } from '@/store/useAssetStore';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, User, Mail, Lock, ShieldAlert, Layers, CheckCircle2, ChevronRight, KeyRound } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function SignupPage() {
  const router = useRouter();
  
  // Form Steps: 1 = Account Credentials, 2 = Corporate Division, 3 = Welcome/Key
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [departmentName, setDepartmentName] = useState('Engineering');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tempClearanceCode, setTempClearanceCode] = useState('');

  const addEmployeeOffline = useAssetStore((state) => state.addEmployee);
  const loginUser = useAssetStore((state) => state.setCurrentUser);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let serverSuccess = false;
      try {
        const res = await fetch('http://localhost:5000/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, departmentName })
        });
        const data = await res.json();
        
        if (res.ok) {
          serverSuccess = true;
          localStorage.setItem('accessToken', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          localStorage.setItem('currentUser', JSON.stringify(data.user));
          loginUser(data.user.role);
          addEmployeeOffline(name, email, departmentName);
          
          setTempClearanceCode(Math.floor(100000 + Math.random() * 90000).toString());
          setStep(3); // Go to final welcome step
          confetti({ particleCount: 80, spread: 60, colors: ['#3b82f6', '#10b981'] });
        } else {
          setError(data.error || 'Registration failed');
        }
      } catch (netErr) {
        console.warn('Backend server offline. Registering offline employee node.');
        addEmployeeOffline(name, email, departmentName);
        loginUser('Employee');
        setTempClearanceCode(Math.floor(100000 + Math.random() * 90000).toString());
        setStep(3); // Go to final welcome step
        confetti({ particleCount: 80, spread: 60, colors: ['#3b82f6', '#10b981'] });
      }
    } catch (err: any) {
      setError('An error occurred during account creation');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishOnboarding = () => {
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mesh-dark px-4 py-12 relative overflow-hidden">
      
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel border border-white/10 p-8 rounded-2xl max-w-md w-full shadow-2xl relative z-10"
      >
        {/* Step Indicator */}
        <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4">
          {[1, 2, 3].map((s) => {
            const active = step >= s;
            const current = step === s;
            return (
              <div key={s} className="flex items-center space-x-2">
                <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-black digital-font transition ${
                  active 
                    ? 'bg-blue-600/25 border-blue-500 text-blue-400' 
                    : 'bg-slate-900 border-white/5 text-slate-500'
                }`}>
                  {s}
                </div>
                {current && (
                  <span className="text-[9px] font-black uppercase text-white tracking-wider hidden sm:inline">
                    {s === 1 ? 'Credentials' : s === 2 ? 'Division' : 'Clearance'}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-[10px] text-red-400 flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              className="space-y-4"
            >
              <div className="text-center mb-4">
                <h2 className="text-sm font-black text-white uppercase tracking-widest digital-font">Credentials Registry</h2>
                <span className="text-[8px] text-slate-500 uppercase tracking-widest block mt-0.5">Enter key identification logs</span>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Operator Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="Miller"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Secure Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="miller@assetflow.ai"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Pass Phrase</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (name && email && password) setStep(2);
                  else setError('Please fill in all security parameter blocks.');
                }}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 font-black text-[10px] uppercase tracking-wider rounded-xl flex items-center justify-center space-x-1.5 transition"
              >
                <span>Proceed to Division Settings</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              className="space-y-4"
            >
              <div className="text-center mb-4">
                <h2 className="text-sm font-black text-white uppercase tracking-widest digital-font">Corporate Division</h2>
                <span className="text-[8px] text-slate-500 uppercase tracking-widest block mt-0.5">Assign operator unit coordinate</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block">Division Registry</label>
                <select
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50 appearance-none"
                >
                  <option value="Executive">Executive Core Hub</option>
                  <option value="Operations">Operations Warehouse Dispatch</option>
                  <option value="Engineering">Engineering Infrastructure</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleSignup}
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition shadow-[0_0_20px_rgba(59,130,246,0.2)]"
              >
                {loading ? 'Encrypting Profile Node...' : 'Authorize New Personnel Node'}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full py-2 text-slate-500 hover:text-slate-300 text-[9px] font-bold uppercase tracking-wider transition"
              >
                Back to Credentials
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-4"
            >
              <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6 animate-pulse" />
              </div>

              <div className="space-y-1">
                <span className="text-[8px] text-emerald-400 font-black uppercase tracking-widest block">Clearance Authorized</span>
                <h2 className="text-sm font-black text-white uppercase digital-font">Welcome Operator: {name}</h2>
              </div>

              <p className="text-slate-500 text-[10px] leading-relaxed">
                Your personnel record has been registered successfully. Keep your temporary security OTP key token below:
              </p>

              {/* Temporary Security Code Display */}
              <div className="p-3 bg-slate-950 border border-white/5 rounded-xl font-mono text-emerald-400 text-sm tracking-widest flex items-center justify-center space-x-2">
                <KeyRound className="w-4 h-4 text-emerald-400" />
                <span>{tempClearanceCode}</span>
              </div>

              <button
                onClick={handleFinishOnboarding}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition"
              >
                Enter secure HUD dashboard
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      
    </div>
  );
}
