import React, { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Battery, Wifi, Signal } from 'lucide-react';

interface PhoneFrameProps {
  children: ReactNode;
  className?: string;
}

export function PhoneFrame({ children, className }: PhoneFrameProps) {
  return (
    <div className="flex justify-center items-center min-h-screen p-4 md:p-8 bg-gradient-to-br from-blue/10 via-slate-100 to-orange/15">
      <div className={cn(
        "relative w-full max-w-[375px] h-[812px] bg-bg rounded-[44px] border-[2px] border-[#B8C4DC] shadow-[0_0_0_6px_#fff,0_24px_60px_rgba(26,92,255,0.18),0_4px_12px_rgba(0,0,0,0.08)] overflow-hidden flex flex-col transition-all duration-300",
        className
      )}>
        {/* Dynamic Island */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[34px] bg-[#0F1B3C] rounded-b-[20px] z-50 pointer-events-none" />
        
        {/* Status Bar */}
        <div className="flex justify-between items-center px-8 pt-4 pb-2 text-[11px] font-mono text-muted z-40 bg-transparent">
          <div className="font-bold">9:41</div>
          <div className="flex gap-1.5 items-center">
            <Signal size={12} strokeWidth={2.5} />
            <Wifi size={12} strokeWidth={2.5} />
            <Battery size={14} strokeWidth={2} className="rotate-0" />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden relative flex flex-col">
          {children}
        </div>

        {/* Home Indicator */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-[130px] h-1.5 bg-[#0F1B3C]/10 rounded-full z-50 pointer-events-none" />
      </div>
    </div>
  );
}
