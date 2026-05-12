import React from 'react';
import { cn } from '../lib/utils';
import { Home, Map, QrCode, ClipboardList, User } from 'lucide-react';

export type TabType = 'home' | 'map' | 'scan' | 'log' | 'profile';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs: { id: TabType; icon: React.ElementType; label: string }[] = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'map', icon: Map, label: 'Map' },
    { id: 'scan', icon: QrCode, label: 'Scan & In' },
    { id: 'log', icon: ClipboardList, label: 'Log' },
    { id: 'profile', icon: User, label: 'Me' },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-surface border-t border-border flex items-end pt-2 pb-6 px-2 z-50 shadow-[0_-4px_20px_rgba(26,92,255,0.07)]">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const isScan = tab.id === 'scan';

        if (isScan) {
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex-1 flex flex-col items-center gap-1 group relative -top-6 outline-none"
            >
              <div className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-[0_4px_16px_rgba(255,107,26,0.45)]",
                isActive ? "bg-orange-dark shadow-[0_4px_20px_rgba(255,107,26,0.6)]" : "bg-orange"
              )}>
                <tab.icon className="w-7 h-7 text-white stroke-[2.2]" />
              </div>
              <span className="text-[10px] font-bold text-orange mt-1">Scan & In</span>
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="flex-1 flex flex-col items-center gap-1 py-1 transition-all duration-300 outline-none"
          >
            <tab.icon className={cn(
              "w-5.5 h-5.5 transition-colors duration-200 stroke-[2]",
              isActive ? "text-blue" : "text-muted"
            )} />
            <span className={cn(
              "text-[10px] font-semibold transition-colors duration-200",
              isActive ? "text-blue" : "text-muted"
            )}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
