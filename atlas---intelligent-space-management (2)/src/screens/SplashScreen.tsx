import React from 'react';
import { motion } from 'motion/react';
import { Boxes } from 'lucide-react';

interface SplashScreenProps {
  onGetStarted: () => void;
}

export function SplashScreen({ onGetStarted }: SplashScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-blue p-10 gap-8">
      <div className="flex flex-col items-center gap-6">
        <motion.div 
          className="w-[84px] h-[84px] bg-white rounded-[28px] flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.25)] animate-splash-pulse"
        >
          <Boxes className="w-11 h-11 text-blue stroke-[2]" />
        </motion.div>

        <div className="text-center">
          <h1 className="font-extrabold text-[48px] tracking-[-2px] text-white leading-none">
            ATLAS
          </h1>
          <p className="font-mono text-[9px] text-white/70 tracking-[4px] uppercase mt-2">
            INTELLIGENT SPACE MANAGEMENT
          </p>
        </div>

        <p className="text-[13px] text-white/75 text-center leading-[1.7] max-w-[260px] mt-2">
          QR-based access and real-time room tracking for Bicol University Polangui
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-[280px] mt-8">
        <button
          onClick={onGetStarted}
          className="bg-orange text-white font-bold text-[15px] py-4 rounded-[14px] shadow-[0_4px_16px_rgba(255,107,26,0.35)] active:scale-95 transition-all outline-none"
        >
          Get Started
        </button>
      </div>
    </div>
  );
}
