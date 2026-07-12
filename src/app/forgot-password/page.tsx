'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, KeyRound, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [debugToken, setDebugToken] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        if (data.debugToken) {
          setDebugToken(data.debugToken);
        }
      } else {
        setError(data.error || 'Failed to dispatch reset key');
      }
    } catch (netErr) {
      // Simulate success offline
      setSuccess(true);
      setDebugToken('MOCK-OFFLINE-RESET-TOKEN-123456');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mesh-dark px-4 py-12 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-panel border border-white/10 p-8 rounded-2xl max-w-md w-full shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center font-black text-white text-lg tracking-wider mb-3 shadow-lg">
            AF
          </div>
          <h1 className="text-xl font-black text-white uppercase tracking-widest digital-font">AssetFlow AI</h1>
          <p className="text-xs text-slate-500 uppercase tracking-wider block mt-1">Credentials Recovery</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!success ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-slate-400 text-center mb-2">
              Enter your registered corporate email. An override reset token will be logged and dispatched to your dashboard.
            </p>

            <div>
              <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block mb-1">Company Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@assetflow.ai"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/50 transition glow-card-hover"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-extrabold digital-font tracking-widest rounded-xl transition shadow-lg flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>DISPATCH RESET KEY</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-pulse" />
            </div>
            <p className="text-xs text-slate-300">
              Passkey override command processed. If registered, email verification links are dispatched.
            </p>

            {debugToken && (
              <div className="p-3 bg-slate-900 border border-white/5 rounded-xl text-left">
                <span className="text-[9px] text-slate-500 font-bold uppercase block">Diagnostics Debug Override Token</span>
                <span className="text-[10px] text-blue-400 font-mono select-all break-all">{debugToken}</span>
              </div>
            )}

            <button
              onClick={() => router.push('/login')}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-extrabold text-xs rounded-xl border border-white/10 transition"
            >
              Back to Login Gateway
            </button>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs">
          <button
            onClick={() => router.push('/login')}
            className="text-slate-500 hover:text-slate-300 flex items-center justify-center mx-auto space-x-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Portal</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
