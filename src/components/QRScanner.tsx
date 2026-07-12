'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAssetStore, Asset } from '@/store/useAssetStore';
import { Camera, RefreshCw, Layers, ShieldCheck, User, Sparkles, X, Volume2, ShieldAlert } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QRScannerProps {
  onAssetScanned?: (assetId: string) => void;
}

export default function QRScanner({ onAssetScanned }: QRScannerProps) {
  const assets = useAssetStore((state) => state.assets);
  const employees = useAssetStore((state) => state.employees);
  const updateAssetStatus = useAssetStore((state) => state.updateAssetStatus);

  const [scanTargetId, setScanTargetId] = useState('AF-100');
  const [scannedAsset, setScannedAsset] = useState<Asset | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [useWebcam, setUseWebcam] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Web Audio API beep synthesizer
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // high pitched clean beep
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {
      console.warn('Web Audio API not supported or blocked:', e);
    }
  };

  // Handle webcam stream toggling
  useEffect(() => {
    if (useWebcam) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.error('Camera access failed:', err);
          alert('Could not acquire camera feed. Operating in HUD Simulator mode.');
          setUseWebcam(false);
        });
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [useWebcam]);

  // Draw Camera Scanner Overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let laserY = 0;
    let direction = 1;

    const drawHUD = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      // If webcam is active, draw video frames onto canvas background
      if (useWebcam && videoRef.current && videoRef.current.readyState === 4) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      } else {
        // Draw futuristic static radar mesh if no webcam
        ctx.fillStyle = '#060a1f';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.width; i += 25) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
        }
      }

      // Scanner Viewport Target
      const size = 150;
      const x = cx - size / 2;
      const y = cy - size / 2;

      ctx.strokeStyle = isScanning ? 'rgba(16, 185, 129, 0.5)' : 'rgba(59, 130, 246, 0.5)';
      ctx.lineWidth = 2;
      
      // Target Corners
      // Top Left
      ctx.beginPath(); ctx.moveTo(x, y + 25); ctx.lineTo(x, y); ctx.lineTo(x + 25, y); ctx.stroke();
      // Top Right
      ctx.beginPath(); ctx.moveTo(x + size, y + 25); ctx.lineTo(x + size, y); ctx.lineTo(x + size - 25, y); ctx.stroke();
      // Bottom Left
      ctx.beginPath(); ctx.moveTo(x, y + size - 25); ctx.lineTo(x, y + size); ctx.lineTo(x + 25, y + size); ctx.stroke();
      // Bottom Right
      ctx.beginPath(); ctx.moveTo(x + size, y + size - 25); ctx.lineTo(x + size, y + size); ctx.lineTo(x + size - 25, y + size); ctx.stroke();

      // Scan Laser line animation
      if (isScanning) {
        laserY += 2 * direction;
        if (laserY > size || laserY < 0) direction *= -1;

        ctx.strokeStyle = 'rgba(16, 185, 129, 0.9)';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 10;
        
        ctx.beginPath();
        ctx.moveTo(x, y + laserY);
        ctx.lineTo(x + size, y + laserY);
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        // Matrix codes dots inside box
        ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
        for (let idx = 0; idx < 12; idx++) {
          ctx.fillText(
            Math.random() > 0.5 ? '1' : '0', 
            x + 10 + (idx * 11), 
            y + 20 + ((idx * 13) % (size - 10))
          );
        }
      } else {
        // Standby instructions
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '10px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText('ALIGN QR TAG WITH RETICLE', cx, cy);
      }

      frameId = requestAnimationFrame(drawHUD);
    };

    drawHUD();
    return () => cancelAnimationFrame(frameId);
  }, [isScanning, useWebcam]);

  // Execute scan simulation
  const triggerScan = () => {
    setIsScanning(true);
    setScannedAsset(null);
    playBeep();

    setTimeout(() => {
      setIsScanning(false);
      const matched = assets.find((a) => a.id === scanTargetId) || assets[0];
      setScannedAsset(matched);
      playBeep();

      // Confetti burst on successful scan match!
      confetti({ particleCount: 30, spread: 45, colors: ['#10b981', '#3b82f6'] });

      // Parent callback if supplied
      if (onAssetScanned) {
        onAssetScanned(matched.id);
      }
    }, 2000);
  };

  const getHolderName = (hId?: string) => {
    if (!hId) return 'Shared Pool';
    return employees.find(e => e.id === hId)?.name || 'Unknown';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Scanner Viewport Box */}
      <div className="glass-panel border border-white/5 p-4 flex flex-col space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center">
            <Camera className="w-4 h-4 mr-1.5 text-blue-400 animate-pulse" /> Optic Scanner HUD
          </h3>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setUseWebcam(prev => !prev)}
              className={`px-2.5 py-1 text-[10px] font-bold rounded border transition ${useWebcam ? 'bg-emerald-600/30 text-emerald-400 border-emerald-500/40' : 'bg-slate-900/70 text-slate-400 border-white/10'}`}
            >
              WEBCAM
            </button>
            <select
              value={scanTargetId}
              onChange={(e) => setScanTargetId(e.target.value)}
              className="bg-slate-900 border border-white/10 text-slate-300 text-[10px] px-2 py-0.5 rounded"
            >
              {assets.map((a) => <option key={a.id} value={a.id}>{a.id} ({a.name})</option>)}
            </select>
          </div>
        </div>

        {/* Hidden video element for webcam */}
        {useWebcam && (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="hidden"
          />
        )}

        <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-white/10 shadow-inner">
          <canvas ref={canvasRef} width={450} height={253} className="w-full h-full" />
          
          {/* Scanning HUD grid decals */}
          <div className="absolute top-2 left-2 text-[8px] text-slate-500 font-mono">SYS_DEC: [QR_DECODE_A_ACTIVE]</div>
          <div className="absolute bottom-2 right-2 text-[8px] text-slate-500 font-mono">FPS: 60 / HUD_BEEP: ON</div>
        </div>

        <button
          onClick={triggerScan}
          disabled={isScanning}
          className={`w-full py-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
            isScanning ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 cursor-not-allowed animate-pulse' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'DECODING QR METRICS...' : 'EXECUTE DIGITAL SWEEP'}</span>
        </button>
      </div>

      {/* Scanned Result Hologram Panel */}
      <div className="flex flex-col justify-center">
        {scannedAsset ? (
          <div className="glass-panel border border-emerald-500/30 p-5 bg-slate-950/60 backdrop-blur-xl relative overflow-hidden flex flex-col space-y-4 animate-float-hologram">
            {/* Corner decals */}
            <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 blur-xl rounded-full" />
            <button onClick={() => setScannedAsset(null)} className="absolute top-3 right-3 text-slate-500 hover:text-slate-300">
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center digital-font">
                <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Optic Integrity Verified
              </span>
              <h2 className="text-lg font-bold text-white mt-1">{scannedAsset.name}</h2>
              <p className="text-xs text-slate-400">{scannedAsset.tag} • Serial: {scannedAsset.serialNumber}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs border-y border-white/5 py-3">
              <div>
                <span className="text-slate-500 block uppercase text-[9px]">Holder / Department</span>
                <span className="font-semibold text-slate-200 mt-0.5 flex items-center">
                  <User className="w-3.5 h-3.5 mr-1 text-blue-400" /> {getHolderName(scannedAsset.currentHolderId)} ({scannedAsset.department})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[9px]">Location Zone</span>
                <span className="font-semibold text-slate-200 mt-0.5">{scannedAsset.location}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[9px]">Asset Health Score</span>
                <span className={`font-bold mt-0.5 ${scannedAsset.healthScore > 80 ? 'text-emerald-400' : 'text-orange-400'}`}>
                  {scannedAsset.healthScore}% - Excellent
                </span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[9px]">Active Status</span>
                <span className="font-semibold text-blue-400 mt-0.5 uppercase">{scannedAsset.status}</span>
              </div>
            </div>

            {/* Quick Actions inside scanner */}
            <div className="flex space-x-2 pt-1">
              {scannedAsset.status === 'Allocated' && (
                <button
                  onClick={() => {
                    updateAssetStatus(scannedAsset.id, 'Available');
                    setScannedAsset(prev => prev ? { ...prev, status: 'Available' } : null);
                  }}
                  className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-white/10 transition"
                >
                  Return to Pool
                </button>
              )}
              <button
                onClick={() => {
                  alert(`Directing to Passport details for ${scannedAsset.id}`);
                }}
                className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>Full Passport</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="h-full min-h-[180px] border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-slate-600 p-6 text-center">
            <Layers className="w-8 h-8 text-slate-700 mb-2 animate-bounce" />
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Awaiting Scanner Telemetry</h4>
            <p className="text-[10px] text-slate-500 mt-1 max-w-[250px]">Point the HUD camera at an asset tag or click "Execute Sweep" to test decoding.</p>
          </div>
        )}
      </div>
    </div>
  );
}
