'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAssetStore } from '@/store/useAssetStore';
import { motion, AnimatePresence } from 'framer-motion';
import { KeyRound, Mail, Lock, ShieldAlert, Sparkles, Fingerprint, Eye } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Fingerprint scanner mockup
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  const loginUser = useAssetStore((state) => state.setCurrentUser);
  const employees = useAssetStore((state) => state.employees);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let serverSuccess = false;
      try {
        const res = await fetch('http://localhost:5000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, rememberMe })
        });
        const data = await res.json();
        
        if (res.ok) {
          serverSuccess = true;
          if (data.twoFactorRequired) {
            setTwoFactorRequired(true);
            setTempToken(data.tempToken);
            setLoading(false);
            return;
          }
          localStorage.setItem('accessToken', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          localStorage.setItem('currentUser', JSON.stringify(data.user));
          loginUser(data.user.role);
          confetti({ particleCount: 80, spread: 60, colors: ['#3b82f6', '#10b981'] });
          router.push('/dashboard');
        } else {
          setError(data.error || 'Invalid credentials');
        }
      } catch (netErr) {
        console.warn('Backend server offline. Operating in Local persistent PWA mode.');
        const matched = employees.find((emp) => emp.email === email && emp.status === 'Active');
        if (matched) {
          loginUser(matched.role);
          localStorage.setItem('currentUser', JSON.stringify(matched));
          confetti({ particleCount: 80, spread: 60, colors: ['#3b82f6', '#10b981'] });
          router.push('/dashboard');
        } else {
          setError('Invalid email or password. Offline database check failed.');
        }
      }
    } catch (err: any) {
      setError('An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tempToken, code: otpCode })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        loginUser(data.user.role);
        confetti({ particleCount: 80, spread: 60, colors: ['#10b981'] });
        router.push('/dashboard');
      } else {
        setError(data.error || 'Invalid 2FA Verification Code');
      }
    } catch (err) {
      setError('Connection failure validating security token');
    } finally {
      setLoading(false);
    }
  };

  // Mock fingerprint scan handler to instantly log in as admin
  const handleFingerprintScan = () => {
    if (scanning) return;
    setScanning(true);
    setScanProgress(0);
    setError('');

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            // Log in as seeded Admin
            loginUser('Admin');
            localStorage.setItem('currentUser', JSON.stringify({
              name: 'John Admin',
              email: 'admin@assetflow.ai',
              role: 'Admin'
            }));
            confetti({ particleCount: 80, spread: 60, colors: ['#10b981'] });
            router.push('/dashboard');
            setScanning(false);
          }, 400);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  return (
    <div className="min-h-screen bg-mesh-dark grid grid-cols-1 lg:grid-cols-2 relative overflow-hidden">
      
      {/* 1. LEFT SIDE: SECURITY TELEMETRY & HOLOGRAM */}
      <div className="hidden lg:flex flex-col items-center justify-center border-r border-white/5 bg-slate-950/40 p-12 relative overflow-hidden">
        <div className="absolute top-8 left-8 flex items-center space-x-2.5">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center font-black text-white text-[9px]">
            AF
          </div>
          <span className="text-[10px] font-black uppercase text-white tracking-widest digital-font">AssetFlow OS</span>
        </div>

        {/* Security Hologram Canvas */}
        <div className="w-72 h-72 rounded-full border border-blue-500/10 flex items-center justify-center relative bg-slate-950/60 shadow-[0_0_50px_rgba(59,130,246,0.1)]">
          <HologramCanvas scanning={scanning} />
          {scanning && (
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 z-10 bg-slate-950/70 rounded-full">
              <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest animate-pulse">Scanning biometric...</span>
              <div className="w-32 bg-slate-900 border border-white/10 rounded-full h-1 overflow-hidden">
                <div className="bg-emerald-500 h-full transition-all duration-100" style={{ width: `${scanProgress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Diagnostic log logs scrolling block */}
        <div className="w-full max-w-sm mt-8 p-4 bg-slate-950/80 border border-white/5 rounded-xl text-[8px] font-mono text-slate-500 space-y-1.5 overflow-hidden">
          <span className="text-[9px] font-bold text-blue-400 block uppercase mb-1">Authorization Matrix Log</span>
          <div>[SEC] SECURE_NODE_TUNNEL: INITIATED</div>
          <div>[SEC] SECURE_HANDSHAKE: OK</div>
          <div>[SEC] KEY_CLEARANCE: USER_ROLE_CHECK</div>
          {scanning && <div className="text-emerald-400 animate-pulse">[SEC] BIOMETRICS_SCANNER: ENGAGED - PORT_5000</div>}
        </div>
      </div>

      {/* 2. RIGHT SIDE: GLASS LOGIN CARD */}
      <div className="flex flex-col items-center justify-center p-6 relative">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel border border-white/10 p-8 rounded-2xl max-w-md w-full shadow-2xl relative z-10"
        >
          {/* Header */}
          <div className="flex flex-col items-center mb-8 text-center">
            <h2 className="text-xl font-black text-white uppercase tracking-widest digital-font">Command Gateway</h2>
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-extrabold block mt-1">Authenticate secure profile token</span>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-[10px] text-red-400 flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!twoFactorRequired ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block">Operator Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="admin@assetflow.ai"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block">Access Password</label>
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

              <div className="flex justify-between items-center text-[10px] text-slate-500">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-slate-900 border-white/10 text-blue-500 focus:ring-0 w-3.5 h-3.5"
                  />
                  <span className="font-bold uppercase tracking-wider">Keep Logged In</span>
                </label>

                <button
                  type="button"
                  onClick={() => router.push('/forgot-password')}
                  className="hover:text-blue-400 transition font-bold uppercase tracking-wider"
                >
                  Forgot Key?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white text-xs font-black uppercase tracking-widest rounded-xl transition shadow-[0_0_20px_rgba(59,130,246,0.25)]"
              >
                {loading ? 'Decrypting Session...' : 'Sign In Portal'}
              </button>

              {/* Fingerprint bypass tool */}
              <div className="pt-4 border-t border-white/5 text-center">
                <span className="text-[8px] text-slate-500 uppercase tracking-widest font-extrabold block mb-2.5">
                  Biometrics Clearance
                </span>
                <button
                  type="button"
                  onClick={handleFingerprintScan}
                  disabled={scanning}
                  className="p-3 bg-slate-900 border border-white/10 hover:border-emerald-500/50 text-slate-400 hover:text-emerald-400 rounded-full transition mx-auto flex items-center justify-center shadow-lg group relative overflow-hidden"
                >
                  <Fingerprint className="w-6 h-6 animate-pulse" />
                </button>
                <span className="text-[8px] text-slate-500 uppercase tracking-wider block mt-1">Mock Fingerprint Scan</span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div className="p-3 bg-blue-950/40 border border-blue-500/25 rounded-xl text-[10px] text-blue-400 flex items-center space-x-2">
                <KeyRound className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Two-Factor Authentication is active for this account.</span>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block">Verification Code (OTP)</label>
                <input
                  type="text"
                  required
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 text-center tracking-widest focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition"
              >
                {loading ? 'Verifying Code...' : 'Submit Security Token'}
              </button>
            </form>
          )}
        </motion.div>
      </div>

    </div>
  );
}

// Spinning holographic cylinder lock
function HologramCanvas({ scanning }: { scanning: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let time = 0;

    const draw = () => {
      time += 0.015;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const r = 80;

      // Atmosphere rings
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, r + 20, 0, Math.PI * 2); ctx.stroke();

      // Outer rings rotating
      ctx.strokeStyle = scanning ? 'rgba(16, 185, 129, 0.3)' : 'rgba(59, 130, 246, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, time, time + Math.PI * 0.7);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r, time + Math.PI, time + Math.PI * 1.7);
      ctx.stroke();

      // Core lock cylinder lines
      ctx.strokeStyle = scanning ? 'rgba(16, 185, 129, 0.5)' : 'rgba(59, 130, 246, 0.4)';
      ctx.lineWidth = 1;
      for (let i = -r + 15; i <= r - 15; i += 15) {
        const chord = Math.sqrt(r * r - i * i);
        ctx.beginPath();
        // Horizontal scan lines
        ctx.moveTo(cx - chord, cy + i);
        ctx.lineTo(cx + chord, cy + i);
        ctx.stroke();
      }

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, [scanning]);

  return <canvas ref={canvasRef} width={280} height={280} className="w-full h-full" />;
}
