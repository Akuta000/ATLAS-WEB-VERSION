import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Info, Users, Clock, MapPin, X } from 'lucide-react';
import { getRooms, isSupabaseConfigured } from '../lib/supabase';
import { Room } from '../types';

interface RoomData {
  id: string;
  name: string;
  status: 'available' | 'occupied' | 'maintenance';
  capacity: number;
}

interface MapScreenProps {
  onRoomSelect?: (roomId: string) => void;
}

const mapRooms: RoomData[] = [
  { id: 'elec', name: 'Electrical Rm', status: 'maintenance', capacity: 0 },
  { id: 'lab4', name: 'Comp Lab 4', status: 'available', capacity: 40 },
  { id: 'csdept', name: 'CS Dept', status: 'maintenance', capacity: 20 },
  { id: 'lab1', name: 'Comp Lab 1', status: 'available', capacity: 40 },
  { id: 'cr', name: 'CR', status: 'maintenance', capacity: 0 },
  { id: 'lab5', name: 'Comp Lab 5', status: 'available', capacity: 40 },
  { id: 'lab6', name: 'Comp Lab 6', status: 'available', capacity: 40 },
  { id: 'ecb204', name: 'ECB 204', status: 'available', capacity: 30 },
  { id: 'lab3', name: 'Comp Lab 3', status: 'available', capacity: 40 },
  { id: 'lab2', name: 'Comp Lab 2', status: 'available', capacity: 40 },
  { id: 'ecb203', name: 'ECB 203', status: 'available', capacity: 30 },
  { id: 'ecb202', name: 'ECB 202', status: 'available', capacity: 30 },
  { id: 'ecb201', name: 'ECB 201', status: 'available', capacity: 30 },
];

export function MapScreen({ onRoomSelect }: MapScreenProps) {
  const [selectedRoom, setSelectedRoom] = useState<RoomData | null>(null);
  const [rooms, setRooms] = useState<RoomData[]>(mapRooms);

  useEffect(() => {
    async function fetchRooms() {
      if (!isSupabaseConfigured) return;
      const data = await getRooms();
      if (data) {
        setRooms(prev => prev.map(pr => {
          const live = data.find(r => r.id === pr.id);
          return live ? { ...pr, status: live.status as any } : pr;
        }));
      }
    }
    fetchRooms();
  }, []);

  const getStatusColor = (status: RoomData['status']) => {
    switch (status) {
      case 'available': return 'bg-success/10 border-success/30 text-success';
      case 'occupied': return 'bg-danger/10 border-danger/30 text-danger';
      case 'maintenance': return 'bg-muted/10 border-muted/30 text-muted';
    }
  };

  const getStatusDot = (status: RoomData['status']) => {
    switch (status) {
      case 'available': return 'bg-success';
      case 'occupied': return 'bg-danger';
      case 'maintenance': return 'bg-muted';
    }
  };

  const RoomComponent = ({ id, name, className }: { id: string, name: string, className?: string }) => {
    const data = rooms.find(r => r.id === id) || { id, name, status: 'available', capacity: 40 } as RoomData;
    const isExcluded = data.status === 'maintenance';

    return (
      <button
        onClick={() => !isExcluded && setSelectedRoom(data)}
        disabled={isExcluded}
        className={cn(
          "rounded-lg border-[1.5px] p-2 flex flex-col items-center justify-center transition-all group",
          !isExcluded && "active:scale-95",
          getStatusColor(data.status),
          isExcluded && "opacity-60 cursor-default",
          className
        )}
      >
        <span className="text-[9px] font-extrabold uppercase leading-tight text-center">{data.name}</span>
        <span className="text-[7px] font-bold mt-0.5 opacity-80 uppercase">
          {data.status === 'available' ? 'Available' : data.status === 'occupied' ? 'Occupied' : 'Service'}
        </span>
      </button>
    );
  };

  return (
    <div className="flex flex-col h-full bg-bg overflow-y-auto pb-24">
      <div className="bg-blue px-5 pt-8 pb-6 shrink-0 relative overflow-hidden">
        <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full" />
        <h2 className="text-[20px] font-extrabold text-white leading-none">Campus Map</h2>
        <p className="text-[12px] text-white/70 mt-1.5">CSD Building — 2nd Floor</p>
      </div>

      <div className="flex gap-4 px-4 py-3 bg-surface border-b border-border shrink-0 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-success" />
          <span className="text-[10px] font-bold text-muted uppercase">Available</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-danger" />
          <span className="text-[10px] font-bold text-muted uppercase">Occupied</span>
        </div>
      </div>

      <div className="p-4 flex-1">
        <div className="bg-surface border-2 border-border rounded-2xl p-4 shadow-inner relative min-h-[500px]">
          <div className="text-[10px] font-bold text-blue tracking-[2px] uppercase text-center mb-6 opacity-40">2nd Floor Plan</div>
          
          {/* Top Row */}
          <div className="grid grid-cols-5 gap-2 h-16 mb-4">
            <RoomComponent id="elec" name="Electrical" />
            <RoomComponent id="lab4" name="Lab 4" />
            <RoomComponent id="csdept" name="CS Dept" />
            <RoomComponent id="lab1" name="Lab 1" />
            <RoomComponent id="cr" name="CR" />
          </div>

          <div className="flex gap-4">
            {/* Left Wing */}
            <div className="flex flex-col gap-2 w-1/4">
              <RoomComponent id="lab5" name="Lab 5" className="h-16" />
              <RoomComponent id="lab6" name="Lab 6" className="h-16" />
              <RoomComponent id="ecb204" name="ECB 204" className="h-16" />
            </div>

            {/* Hallway & Inner Rooms */}
            <div className="flex-1 flex flex-col">
              <div className="bg-surface-2/50 border border-border border-dashed rounded-lg h-24 flex items-center justify-center mb-4">
                <span className="text-[10px] font-bold text-muted/30 uppercase tracking-[4px] rotate-[-90deg] md:rotate-0">Hallway</span>
              </div>
              <div className="grid grid-cols-2 gap-2 h-20 px-2">
                <RoomComponent id="lab3" name="Lab 3" />
                <RoomComponent id="lab2" name="Lab 2" />
              </div>
              <div className="mt-8 text-center">
                <div className="text-[18px] font-extrabold text-muted/20 tracking-[2px]">2ND FLOOR</div>
              </div>
            </div>

            {/* Right Wing */}
            <div className="flex flex-col gap-2 w-1/4">
              <RoomComponent id="ecb203" name="ECB 203" className="h-16" />
              <RoomComponent id="ecb202" name="ECB 202" className="h-16" />
              <RoomComponent id="ecb201" name="ECB 201" className="h-16" />
            </div>
          </div>

          {/* Entrance Label */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 bg-blue text-white text-[8px] font-bold px-3 py-0.5 rounded-full">MAIN ENTRANCE</div>
        </div>
      </div>

      <AnimatePresence>
        {selectedRoom && (
          <div className="fixed inset-0 z-[200] flex items-end justify-center px-4 pb-4">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setSelectedRoom(null)}
               className="absolute inset-0 bg-text/60 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              className="relative w-full max-w-[375px] bg-surface rounded-[32px] p-6 shadow-2xl z-20"
            >
              <div className="w-10 h-1 bg-border rounded-full mx-auto mb-6" />
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2",
                    getStatusColor(selectedRoom.status)
                  )}>
                    <div className={cn("w-1.5 h-1.5 rounded-full", getStatusDot(selectedRoom.status))} />
                    {selectedRoom.status === 'available' ? 'Available' : selectedRoom.status === 'occupied' ? 'Occupied' : 'Service'}
                  </div>
                  <h3 className="text-[22px] font-extrabold text-text leading-tight">{selectedRoom.name}</h3>
                  <p className="text-[12px] text-muted font-medium mt-1">CSD Building · 2nd Floor</p>
                </div>
                <button 
                  onClick={() => setSelectedRoom(null)}
                  className="w-8 h-8 rounded-full bg-surface-2 flex items-center justify-center text-muted outline-none"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-surface-2 rounded-2xl p-4 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-muted">
                    <Users size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Capacity</span>
                  </div>
                  <div className="text-[16px] font-extrabold text-text">{selectedRoom.capacity} People</div>
                </div>
                <div className="bg-surface-2 rounded-2xl p-4 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-muted">
                    <Clock size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Hours</span>
                  </div>
                  <div className="text-[16px] font-extrabold text-text">7AM - 9PM</div>
                </div>
              </div>

              {selectedRoom.status === 'occupied' && (
                <div className="bg-danger/5 border-1.5 border-danger/10 rounded-2xl p-4 flex flex-col gap-3 mb-6">
                  <div className="text-[10px] font-bold text-danger uppercase tracking-wider">Current Occupancy</div>
                  <div className="flex justify-between items-center text-[13px]">
                    <span className="text-muted font-medium">User</span>
                    <span className="text-text font-bold uppercase">Faculty / Class</span>
                  </div>
                </div>
              )}

              <button 
                onClick={() => {
                  if (selectedRoom.status === 'available') {
                    onRoomSelect?.(selectedRoom.id);
                    setSelectedRoom(null);
                  }
                }}
                disabled={selectedRoom.status !== 'available'}
                className={cn(
                  "w-full py-4 text-white font-bold text-[15px] rounded-[16px] shadow-[0_4px_16px_rgba(41,171,226,0.3)] outline-none active:scale-95 transition-all",
                  selectedRoom.status === 'available' ? "bg-blue" : "bg-muted opacity-50 cursor-not-allowed"
                )}
              >
                {selectedRoom.status === 'available' ? 'Secure Space' : 'Details'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
