import React, { useState, useEffect } from 'react';
import { User, Room } from '../types';
import { cn } from '../lib/utils';
import { Search, Bell, History, ArrowRight, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { getRooms, isSupabaseConfigured } from '../lib/supabase';

interface HomeScreenProps {
  user: User | null;
  onRoomSelect?: (roomId: string) => void;
}

export function HomeScreen({ user, onRoomSelect }: HomeScreenProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filter, setFilter] = useState<'all' | 'available' | 'occupied' | 'maintenance'>('all');
  const [offline, setOffline] = useState(!isSupabaseConfigured);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    async function fetchRooms() {
      if (!isSupabaseConfigured) return;
      
      setLoading(true);
      const data = await getRooms();
      if (data) {
        // Filter out CR, Electrical Rm, CS Dept from usage lists
        const filteredRoomsList = data.filter(r => !['cr', 'elec', 'csdept'].includes(r.id));
        setRooms(filteredRoomsList);
        setOffline(false);
      } else {
        setOffline(true);
      }
      setLoading(false);
    }
    
    fetchRooms();
  }, []);

  const filteredRooms = rooms.filter(r => filter === 'all' || r.status === filter);
  const stats = {
    available: rooms.filter(r => r.status === 'available').length,
    occupied: rooms.filter(r => r.status === 'occupied').length,
    maintenance: rooms.filter(r => r.status === 'maintenance').length,
  };

  const filterOptions = [
    { id: 'all', label: 'All', count: rooms.length, color: undefined },
    { id: 'available', label: 'Open', count: stats.available, color: 'text-success' },
    { id: 'occupied', label: 'Busy', count: stats.occupied, color: 'text-danger' },
    { id: 'maintenance', label: 'Fix', count: stats.maintenance, color: 'text-muted' },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-bg overflow-y-auto pb-24">
      {/* Offline Banner */}
      {offline && (
        <div className="bg-danger/10 border-b border-danger/20 text-danger text-[11px] font-bold text-center py-2.5 flex items-center justify-center gap-2 px-4">
          <AlertCircle size={14} />
          <span>Live data unavailable. Please configure Supabase in settings.</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-blue px-5 pt-8 pb-7 relative overflow-hidden flex-shrink-0">
        <div className="absolute top-[-40px] right-[-40px] w-45 h-45 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute bottom-[-50px] left-[-20px] w-32 h-32 rounded-full bg-white/5 pointer-events-none" />
        
        <div className="flex justify-between items-start relative z-10">
          <div>
            <h2 className="text-[28px] font-extrabold text-white leading-tight tracking-[-0.5px]">Mabalos!</h2>
            <p className="text-[20px] font-semibold text-white/90 leading-tight mt-0.5">{user?.name?.split(' ')[0]}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[13px] font-medium text-white/80">{user?.course || 'Student'}</span>
              <div className="w-1.2 h-1.2 rounded-full bg-white/50" />
              <span className="text-[13px] font-medium text-white/80">BU Polangui</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="w-11 h-11 bg-orange rounded-full flex items-center justify-center text-[17px] font-extrabold text-white shadow-[0_4px_14px_rgba(255,107,26,0.45)]">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="flex gap-2">
              <button className="w-9 h-9 bg-white/20 border border-white/20 rounded-full flex items-center justify-center outline-none active:scale-95 transition-all">
                <Search size={18} className="text-white" />
              </button>
              <button className="w-9 h-9 bg-white/20 border border-white/20 rounded-full flex items-center justify-center outline-none active:scale-95 transition-all">
                <Bell size={18} className="text-white" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 mt-5 relative z-10">
          <div className="flex-1 bg-white/18 border border-white/22 rounded-[14px] p-3 flex items-center gap-2.5 backdrop-blur-sm">
            <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
              <History size={15} className="text-white stroke-[2.2]" />
            </div>
            <div>
              <div className="text-[22px] font-extrabold text-white leading-none">{user?.total_sessions || 0}</div>
              <div className="text-[10px] font-semibold text-white/75 uppercase tracking-wider mt-0.5">Sessions</div>
            </div>
          </div>

          <div className="flex-1 bg-white/18 border border-white/22 rounded-[14px] p-3 flex items-center gap-2.5 backdrop-blur-sm">
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#4DF0A0] shadow-[0_0_6px_#4DF0A0] animate-pulse" />
                <span className="text-white/85 font-mono text-[12px] font-bold">LIVE</span>
              </div>
              <div className="text-[10px] font-semibold text-white/75 uppercase tracking-wider mt-0.5">Status</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Segmented Control */}
      <div className="px-4 pt-4 shrink-0">
        <div className="bg-surface border border-border p-1 rounded-2xl flex gap-1 shadow-sm">
          {filterOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setFilter(opt.id as any)}
              className={cn(
                "flex-1 py-2.5 rounded-xl flex flex-col items-center border border-transparent transition-all outline-none",
                filter === opt.id 
                  ? "bg-bg border-border/50 shadow-sm" 
                  : "hover:bg-bg/50"
              )}
            >
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-wider",
                filter === opt.id ? "text-blue" : "text-muted"
              )}>
                {opt.label}
              </span>
              <div className={cn(
                "text-[16px] font-black leading-none mt-1",
                filter === opt.id ? (opt.color || "text-text") : "text-muted/60"
              )}>
                {opt.count}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Room List Section */}
      <div className="mt-5">
        <div className="flex justify-between items-center px-4 mb-2.5">
          <h3 className="text-[11px] font-bold text-muted uppercase tracking-[1.5px]">
            {filter === 'all' ? 'All Spaces' : `${filter} Spaces`}
          </h3>
          <span className="text-[10px] font-bold text-muted/50">{filteredRooms.length} Total</span>
        </div>
        
        <div className="flex flex-col gap-2 px-4">
          {filteredRooms.map((room) => (
            <motion.div
              layout
              key={room.id}
              onClick={() => room.status === 'available' && onRoomSelect?.(room.id)}
              className={cn(
                "bg-surface border-1.5 border-border rounded-xl p-3.5 flex items-center gap-3 shadow-[0_1px_4px_rgba(0,0,0,0.04)] active:scale-[0.98] transition-all cursor-pointer hover:border-blue group",
                room.status !== 'available' && "cursor-default opacity-80"
              )}
            >
              <div className={cn(
                "w-2.5 h-2.5 rounded-full shrink-0",
                room.status === 'available' && "bg-success shadow-[0_0_6px_var(--color-success)]",
                room.status === 'occupied' && "bg-danger shadow-[0_0_6px_var(--color-danger)]",
                room.status === 'maintenance' && "bg-muted shadow-[0_0_6px_var(--color-muted)]"
              )} />
              
              <div className="flex-1">
                <div className="text-[13px] font-bold text-text group-hover:text-blue transition-colors">{room.name}</div>
                <div className="text-[11px] text-muted mt-0.5">{room.floor} · {room.building}</div>
              </div>

              <div className={cn(
                "text-[10px] font-bold px-2.5 py-1 rounded-full",
                room.status === 'available' && "bg-success/10 text-success uppercase",
                room.status === 'occupied' && "bg-danger/10 text-danger uppercase",
                room.status === 'maintenance' && "bg-muted/10 text-muted uppercase"
              )}>
                {room.status === 'available' ? 'Available' : room.status === 'occupied' ? 'Occupied' : 'Service'}
              </div>
              
              <ArrowRight size={14} className="text-muted/30 group-hover:text-blue group-hover:translate-x-0.5 transition-all" />
            </motion.div>
          ))}
          {filteredRooms.length === 0 && (
            <div className="py-20 flex flex-col items-center text-center opacity-40">
              <div className="w-16 h-16 rounded-full bg-border flex items-center justify-center mb-4">
                <AlertCircle size={32} />
              </div>
              <p className="text-[13px] font-medium">No spaces found for this filter</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
