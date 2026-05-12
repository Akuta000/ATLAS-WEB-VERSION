import React, { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { 
  ChevronLeft, 
  Scan, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCcw,
  Zap,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface TestScanScreenProps {
  onBack: () => void;
}

export function TestScanScreen({ onBack }: TestScanScreenProps) {
  const [scanning, setScanning] = useState(true);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isVibrating, setIsVibrating] = useState(false);

  const handleScan = (data: any) => {
    if (data && data.text) {
      setScanning(false);
      setResult(data.text);
      
      // Feedback
      if (window.navigator?.vibrate) {
        window.navigator.vibrate(200);
      }
      setIsVibrating(true);
      setTimeout(() => setIsVibrating(false), 500);
    }
  };

  const handleError = (err: any) => {
    console.error(err);
    setError(err?.message || 'Camera access error');
  };

  const reset = () => {
    setScanning(true);
    setResult(null);
    setError(null);
  };

  const isValidFormat = result?.startsWith('ATLAS-ROOM:');

  return (
    <div className="flex flex-col h-full bg-bg">
      {/* Header */}
      <div className="bg-white border-b border-border px-5 py-6 flex items-center justify-between shrink-0">
        <button 
          onClick={onBack}
          className="w-10 h-10 -ml-2 rounded-full border border-border flex items-center justify-center text-text shadow-sm active:scale-95 transition-transform"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <h2 className="text-[17px] font-extrabold text-text tracking-tight">QR Test Runner</h2>
          <p className="text-[10px] font-bold text-blue uppercase tracking-widest">Debug Mode (No Geofence)</p>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </div>

      <div className="flex-1 overflow-y-auto p-5 pb-10">
        {/* Info Card */}
        <div className="bg-blue/5 border border-blue/10 rounded-2xl p-4 mb-6 flex gap-3 items-start">
          <div className="w-8 h-8 bg-blue/10 rounded-lg flex items-center justify-center text-blue shrink-0">
            <Info size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-bold text-text mb-0.5">Development Utility</h4>
            <p className="text-[11px] text-muted leading-relaxed font-medium">
              Use this tool to verify if your QR codes are readable by the system camera. 
              Geofencing and room availability checks are disabled here.
            </p>
          </div>
        </div>

        {/* Scanner Area */}
        <div className="w-full aspect-square bg-text rounded-[32px] overflow-hidden relative shadow-2xl">
          {scanning ? (
            <div className="w-full h-full relative">
              <QrScanner
                delay={300}
                onError={handleError}
                onScan={handleScan}
                constraints={{
                  audio: false,
                  video: { facingMode: 'environment' }
                }}
                resolution={640}
                qrArea={[]}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              
              {/* Scan Overlay */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-[15%] border-2 border-white/20 rounded-2xl" />
                <motion.div 
                  animate={{ top: ['20%', '80%', '20%'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute left-[15%] right-[15%] h-[2px] bg-blue shadow-[0_0_15px_#29abe2]"
                />
              </div>

              {/* Status Indicator */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue animate-pulse" />
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">Active Scanning</span>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-surface-2">
              <AnimatePresence mode="wait">
                {result ? (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className={cn(
                      "w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-transform",
                      isVibrating && "scale-110",
                      isValidFormat ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                    )}>
                      {isValidFormat ? <CheckCircle2 size={40} /> : <AlertCircle size={40} />}
                    </div>
                    <h3 className="text-[18px] font-extrabold text-text mb-2">
                      {isValidFormat ? 'Valid QR Detected' : 'Invalid QR Format'}
                    </h3>
                    <div className="bg-white border border-border rounded-xl p-3 w-full mb-6 font-mono text-[11px] break-all">
                      {result}
                    </div>
                    
                    {!isValidFormat && (
                      <p className="text-[12px] text-muted font-medium mb-6">
                        Codes should start with <code className="text-blue px-1 font-bold">ATLAS-ROOM:</code> followed by the Room ID.
                      </p>
                    )}

                    <button 
                      onClick={reset}
                      className="flex items-center gap-2 bg-blue text-white px-6 py-3 rounded-full font-bold text-[14px] shadow-lg shadow-blue/20 active:scale-95 transition-transform"
                    >
                      <RefreshCcw size={18} />
                      Scan Another
                    </button>
                  </motion.div>
                ) : error ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="w-16 h-16 bg-danger/10 text-danger rounded-full flex items-center justify-center mb-4">
                      <AlertCircle size={32} />
                    </div>
                    <h3 className="text-[16px] font-bold text-text mb-2">Camera Error</h3>
                    <p className="text-[12px] text-muted mb-6">{error}</p>
                    <button 
                      onClick={reset}
                      className="bg-blue text-white px-6 py-3 rounded-xl font-bold text-[13px]"
                    >
                      Retry Camera Access
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Technical Data */}
        <div className="mt-8">
          <h3 className="text-[10px] font-extrabold text-muted uppercase tracking-[1.5px] mb-4">Testing Guidelines</h3>
          <div className="space-y-3">
             <div className="flex gap-3 p-4 bg-surface-2 rounded-2xl border border-border">
                <Zap size={18} className="text-orange shrink-0" />
                <div>
                   <p className="text-[12px] font-bold text-text mb-1">Optimal Lighting</p>
                   <p className="text-[11px] text-muted leading-relaxed">Ensure the QR code is well-lit and not covered by glare or shadows from the device.</p>
                </div>
             </div>
             <div className="flex gap-3 p-4 bg-surface-2 rounded-2xl border border-border">
                <Scan size={18} className="text-blue shrink-0" />
                <div>
                   <p className="text-[12px] font-bold text-text mb-1">Framing</p>
                   <p className="text-[11px] text-muted leading-relaxed">Keep the QR code within the focus area and hold steady for approximately 1 second.</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
