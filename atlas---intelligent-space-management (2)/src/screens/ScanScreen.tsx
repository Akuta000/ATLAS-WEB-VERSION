import React, { useState, useEffect } from 'react';
import { User, Room, Session, LogEntry } from '../types';
import { cn } from '../lib/utils';
import { Scan, Clock, ArrowRight, ShieldCheck, CheckCircle2, XCircle, LogOut, AlertTriangle, MapPin, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import QrScanner from 'react-qr-scanner';
import confetti from 'canvas-confetti';
import { validateBooking } from '../lib/gemini';
import { format, addSeconds } from 'date-fns';
import { getRooms, isSupabaseConfigured, createSession, endSession } from '../lib/supabase';

interface ScanScreenProps {
  user: User | null;
  setUser?: (user: User) => void;
  addLog?: (log: LogEntry) => void;
  initialRoomId?: string | null;
  clearInitialRoom?: () => void;
}

const fallbackRooms: Room[] = [
  { id: 'lab4', name: 'Comp Lab 4', floor: '2F', building: 'CSD Building', status: 'available', capacity: 40, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 12.9716, lng: 77.5946 },
  { id: 'lab1', name: 'Comp Lab 1', floor: '2F', building: 'CSD Building', status: 'available', capacity: 40, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2104, lng: 123.4862 },
  { id: 'lab5', name: 'Comp Lab 5', floor: '2F', building: 'CSD Building', status: 'available', capacity: 40, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2109, lng: 123.4867 },
  { id: 'lab6', name: 'Comp Lab 6', floor: '2F', building: 'CSD Building', status: 'available', capacity: 40, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2111, lng: 123.4869 },
  { id: 'ecb204', name: 'ECB 204', floor: '2F', building: 'CSD Building', status: 'available', capacity: 30, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2110, lng: 123.4868 },
  { id: 'lab3', name: 'Comp Lab 3', floor: '2F', building: 'CSD Building', status: 'available', capacity: 40, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2103, lng: 123.4861 },
  { id: 'lab2', name: 'Comp Lab 2', floor: '2F', building: 'CSD Building', status: 'available', capacity: 40, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2105, lng: 123.4863 },
  { id: 'ecb203', name: 'ECB 203', floor: '2F', building: 'CSD Building', status: 'available', capacity: 30, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2112, lng: 123.4870 },
  { id: 'ecb202', name: 'ECB 202', floor: '2F', building: 'CSD Building', status: 'available', capacity: 30, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2113, lng: 123.4871 },
  { id: 'ecb201', name: 'ECB 201', floor: '2F', building: 'CSD Building', status: 'available', capacity: 30, is_bookable: true, instructor_only: false, geofence_radius: 15, lat: 13.2107, lng: 123.4865 },
];

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // metres
  const phi1 = lat1 * Math.PI/180;
  const phi2 = lat2 * Math.PI/180;
  const dphi = (lat2-lat1) * Math.PI/180;
  const dlambda = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(dphi/2) * Math.sin(dphi/2) +
          Math.cos(phi1) * Math.cos(phi2) *
          Math.sin(dlambda/2) * Math.sin(dlambda/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
}

export function ScanScreen({ user, setUser, addLog, initialRoomId, clearInitialRoom }: ScanScreenProps) {
  const [rooms, setRooms] = useState<Room[]>(fallbackRooms);
  const [offline, setOffline] = useState(!isSupabaseConfigured);
  const [step, setStep] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [duration, setDuration] = useState(5400); // 1.5 hours in seconds
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geofenceError, setGeofenceError] = useState<{ outside: boolean; distance: number } | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    async function fetchRooms() {
      if (!isSupabaseConfigured) return;
      
      const data = await getRooms();
      if (data && data.length > 0) {
        // Filter out CR, Electrical Rm, CS Dept from usage
        const filteredRooms = data.filter(r => !['cr', 'elec', 'csdept'].includes(r.id));
        setRooms(filteredRooms);
        setOffline(false);
      } else {
        setOffline(true);
      }
    }
    
    fetchRooms();
  }, []);

  useEffect(() => {
    if (initialRoomId && rooms.length > 0) {
      const room = rooms.find(r => r.id === initialRoomId);
      if (room && room.status === 'available') {
        setSelectedRoom(room);
        setStep(2);
        clearInitialRoom?.();
      }
    }
  }, [initialRoomId, rooms, clearInitialRoom]);

  // Timer logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeSession && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && activeSession) {
      handleEndSession();
    }
    return () => clearInterval(timer);
  }, [activeSession, timeLeft]);

  const handleScan = async (data: any) => {
    if (data && !loading) {
      setLoading(true);
      setScanning(false);
      setError(null);
      setGeofenceError(null);

      // 1. Geofence Check
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });

        if (selectedRoom?.lat && selectedRoom?.lng) {
          const distance = calculateDistance(
            position.coords.latitude, 
            position.coords.longitude,
            selectedRoom.lat,
            selectedRoom.lng
          );

          if (distance > (selectedRoom.geofence_radius || 15)) {
            setGeofenceError({ outside: true, distance: Math.round(distance) });
            setError(`Geofence rejection: You must be within ${selectedRoom.geofence_radius}m of the entrance.`);
            setLoading(false);
            // Don't reset step immediately, show the error
            return;
          }
        }
      } catch (err) {
        console.warn("Location error:", err);
      }
      
      // 2. AI validation
      try {
        const result = await validateBooking({
          currentTime: format(new Date(), 'HH:mm'),
          roomName: selectedRoom?.name || 'Unknown',
          userRole: user?.role || 'student',
          queueSize: 0
        });

        if (result.approved) {
          const now = new Date();
          const sessionData: Omit<Session, 'id'> = {
            user_id: user?.id || 'u1',
            room_id: selectedRoom?.id || 'r1',
            start_time: now.toISOString(),
            end_time: addSeconds(now, duration).toISOString(),
            planned_duration_seconds: duration,
            status: 'active',
            access_pass_id: user?.access_pass_id || ''
          };

          // Persist to Supabase
          const newSession = await createSession(sessionData);
          
          setActiveSession(newSession);
          setTimeLeft(duration);

          // Update user's session count
          if (user && setUser) {
            setUser({
              ...user,
              total_sessions: (user.total_sessions || 0) + 1
            });
          }

          // Add log
          if (addLog) {
            addLog({
              id: `log-${Date.now()}-in`,
              roomName: selectedRoom?.name || 'Unknown',
              type: 'in',
              time: format(now, 'h:mm a'),
              date: format(now, 'MMMM d, yyyy'),
              detail: `Checked into ${selectedRoom?.name}`
            });
          }

          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#29ABE2', '#FF6B1A', '#0EAB6A']
          });
        } else {
          setError(result.reason || "Booking rejected by AI validator.");
          setStep(1);
        }
      } catch (err) {
        setError("Check-in failed. Please try again.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEndSession = async () => {
    const now = new Date();
    if (activeSession && selectedRoom) {
      // Persist end to Supabase
      await endSession(activeSession.id, selectedRoom.id);

      if (addLog) {
        addLog({
          id: `log-${Date.now()}-out`,
          roomName: selectedRoom.name,
          type: 'out',
          time: format(now, 'h:mm a'),
          date: format(now, 'MMMM d, yyyy'),
          detail: `Checked out from ${selectedRoom.name}`
        });
      }
    }
    setActiveSession(null);
    setTimeLeft(0);
    setStep(1);
    setSelectedRoom(null);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (activeSession) {
    const progress = (timeLeft / activeSession.planned_duration_seconds) * 100;
    const isEnding = timeLeft < 300; // Less than 5 mins

    return (
      <div className="flex flex-col h-full bg-gradient-to-br from-bg to-orange-light/30 p-5 overflow-y-auto">
        <div className="bg-gradient-to-br from-blue via-blue to-orange/40 pt-8 px-6 pb-24 -mx-5 -mt-5 rounded-b-[40px] relative overflow-hidden">
          <div className="absolute top-[-20px] left-[-20px] w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
          <h2 className="text-[24px] font-extrabold text-white leading-tight">Current Session</h2>
          <p className="text-white/70 text-[13px] mt-1">You are currently clocked in</p>
        </div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-surface border-1.5 border-border rounded-3xl p-6 -mt-16 shadow-[0_12px_40px_rgba(26,92,255,0.12)] flex flex-col gap-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold text-blue tracking-[1px] uppercase">Active Session</div>
              <div className="text-[18px] font-extrabold text-text mt-1">{selectedRoom?.name}</div>
            </div>
            <div className="w-12 h-12 bg-blue-light rounded-xl flex items-center justify-center">
              <Clock size={24} className="text-blue" />
            </div>
          </div>

          <div className="text-center py-4">
            <div className={cn(
              "font-mono text-[48px] font-bold tracking-[2px] leading-none transition-colors duration-500",
              isEnding ? "text-danger" : "text-blue"
            )}>
              {formatTime(timeLeft)}
            </div>
            <p className="text-[10px] font-semibold text-muted uppercase tracking-[0.8px] mt-2">Time Remaining</p>
          </div>

          <div className="h-2 bg-border rounded-full overflow-hidden">
            <motion.div 
              className={cn(
                "h-full rounded-full transition-colors duration-500",
                isEnding ? "bg-danger" : "bg-gradient-to-r from-blue to-orange"
              )}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "linear" }}
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="text-[11px] text-muted">
              Checked in at <span className="text-text font-bold">{format(new Date(activeSession.start_time), 'h:mm a')}</span>
            </div>
            <button 
              onClick={handleEndSession}
              className="px-4 py-2 bg-danger/10 border-1.5 border-danger/25 text-danger font-bold text-[12px] rounded-xl flex items-center gap-2 active:scale-95 transition-all"
            >
              <LogOut size={14} /> Early Out
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-bg via-bg to-orange-light/30 overflow-y-auto pb-32">
      <div className="bg-gradient-to-br from-blue via-blue to-orange/30 p-5 pt-8 shrink-0 flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-[-30px] right-[-30px] w-32 h-32 bg-white/10 rounded-full" />
        <div className="w-11 h-11 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm shadow-inner">
          <Scan className="text-white" size={24} />
        </div>
        <div className="flex-1">
          <h2 className="text-[20px] font-extrabold text-white leading-none">Scan Room QR</h2>
          <p className="text-[12px] text-white/70 mt-1.5">Hold your phone up to the room's QR code</p>
        </div>
        <div className="bg-white/20 px-3.5 py-1.5 rounded-full text-[11px] font-bold text-white backdrop-blur-sm border border-white/30">
          Ready
        </div>
      </div>

      <div className="p-5 flex flex-col gap-5">
        {offline && isSupabaseConfigured && (
           <div className="bg-warning/10 border border-warning/20 text-warning text-[10px] font-bold py-2 px-3 rounded-lg flex items-center gap-2">
             <AlertCircle size={14} />
             Live room data unavailable. Using cached spaces.
           </div>
        )}
        {/* Step 1: Choose Room */}
        <div className={cn(
          "bg-surface border-1.5 border-border rounded-2xl p-4 shadow-sm transition-all",
          step === 1 ? "ring-2 ring-blue/20 border-blue/40" : "opacity-70 grayscale-[0.3]"
        )}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-[11px] font-bold text-muted uppercase tracking-wider">Step 1 — Choose a Room</h3>
            {selectedRoom && <span className="text-[11px] font-bold text-blue">{selectedRoom.name}</span>}
          </div>
          
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
            {rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => { setSelectedRoom(room); setStep(2); }}
                disabled={step !== 1}
                className={cn(
                  "w-full p-3 rounded-xl border flex justify-between items-center transition-all",
                  selectedRoom?.id === room.id 
                    ? "bg-blue-light border-blue text-blue" 
                    : "bg-surface-2 border-border text-muted hover:border-blue/50"
                )}
              >
                <div className="text-left">
                  <div className="text-[12px] font-bold">{room.name}</div>
                  <div className="text-[10px] opacity-70">{room.floor} {room.building}</div>
                </div>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full shadow-[0_0_4px_currentColor]",
                    room.status === 'available' ? "bg-success" : "bg-danger"
                  )} />
                  <div className={cn(
                    "text-[10px] font-bold uppercase",
                    room.status === 'available' ? "text-success" : "text-danger"
                  )}>
                    {room.status === 'available' ? 'Available' : 'Busy'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Duration */}
        <div className={cn(
          "bg-surface border-1.5 border-border rounded-2xl p-4 shadow-sm transition-all",
          step === 2 ? "ring-2 ring-blue/20 border-blue/40" : "opacity-70 grayscale-[0.3]"
        )}>
          <h3 className="text-[11px] font-bold text-muted uppercase tracking-wider mb-3">Step 2 — How long will you stay?</h3>
          
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[
              { label: '30 min', val: 1800 },
              { label: '1 hr', val: 3600 },
              { label: '1 hr 30 min', val: 5400 },
              { label: '2 hr', val: 7200 }
            ].map((d) => (
              <button
                key={d.val}
                onClick={() => { setDuration(d.val); setStep(3); }}
                disabled={step !== 2}
                className={cn(
                  "py-2.5 px-1 rounded-xl font-bold text-[12px] border transition-all",
                  duration === d.val 
                    ? "bg-blue-light border-blue text-blue" 
                    : "bg-surface-2 border-border text-muted"
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div className="text-center">
            <p className="text-[11px] text-muted font-medium">Est. end time: <span className="text-blue font-bold">{format(addSeconds(new Date(), duration), 'h:mm a')}</span></p>
          </div>
        </div>

        {/* Step 3: Confirmation Info */}
        <div className={cn(
          "bg-surface border-1.5 border-border rounded-2xl p-4 shadow-sm transition-all flex flex-col gap-2",
          step === 3 ? "ring-2 ring-blue/20 border-blue/40" : "opacity-70 grayscale-[0.3]"
        )}>
          <div className="flex justify-between items-center text-[11px] border-b border-border/50 pb-2">
            <span className="font-bold text-muted uppercase tracking-wider">Your Role</span>
            <span className="font-bold text-text uppercase">{user?.role}</span>
          </div>
          <div className="flex justify-between items-center text-[11px] border-b border-border/50 pb-2">
            <span className="font-bold text-muted uppercase tracking-wider">Access Pass</span>
            <span className="font-mono font-bold text-text">{user?.access_pass_id}</span>
          </div>
          <div className="flex justify-between items-center text-[11px]">
            <span className="font-bold text-muted uppercase tracking-wider">Selected Room</span>
            <span className="font-bold text-success uppercase">{selectedRoom?.name || 'None'}</span>
          </div>
        </div>

        {/* Action Button / Scanner */}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <h3 className="text-[11px] font-bold text-muted uppercase tracking-wider text-center">Step 3 — Scan the room QR</h3>
            
            {geofenceError && (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-danger/10 border-2 border-danger rounded-2xl p-5 mb-2 flex flex-col gap-3 shadow-[0_8px_20px_rgba(229,62,62,0.15)]"
              >
                <div className="flex items-center gap-3 text-danger">
                  <div className="w-10 h-10 bg-danger rounded-full flex items-center justify-center shrink-0">
                    <AlertTriangle size={22} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[15px] leading-tight">Geofence Alert</h4>
                    <p className="text-[11px] font-medium opacity-80 uppercase tracking-wider">Access Denied</p>
                  </div>
                </div>
                
                <div className="h-[1px] bg-danger/20" />
                
                <div className="flex justify-between items-center bg-white/50 p-3 rounded-xl">
                  <div className="flex gap-2 items-center text-[12px] text-danger font-bold">
                    <MapPin size={14} />
                    <span>Current Distance</span>
                  </div>
                  <span className="text-[14px] font-mono font-black text-danger">{geofenceError.distance}m</span>
                </div>
                
                <p className="text-[12px] text-danger/80 font-medium leading-relaxed">
                  You are too far from <span className="font-bold">{selectedRoom?.name}</span>. 
                  Please move closer to the entrance (max {selectedRoom?.geofence_radius}m) to check in.
                </p>

                <button 
                  onClick={() => { setGeofenceError(null); setError(null); setScanning(false); }}
                  className="w-full py-3 bg-danger text-white font-bold text-[13px] rounded-xl active:scale-95 transition-all outline-none"
                >
                  Try Again
                </button>
              </motion.div>
            )}

            {!geofenceError && scanning ? (
               <div className="w-full aspect-square rounded-[32px] overflow-hidden border-[3px] border-blue shadow-[0_0_0_6px_rgba(41,171,226,0.08),0_8px_24px_rgba(0,0,0,0.1)] relative bg-slate-900 transition-all">
                  <QrScanner
                     delay={300}
                     onError={(err: any) => setError(err.message)}
                     onScan={handleScan}
                     constraints={{
                        audio: false,
                        video: { facingMode: 'environment' }
                     }}
                     resolution={640}
                     qrArea={[]}
                     style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  
                  {/* Status Indicator */}
                  <div className="absolute top-4 left-4 bg-blue flex items-center gap-2 px-3 py-1.5 rounded-full shadow-lg z-10">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span className="text-[10px] font-black text-white uppercase tracking-wider">Camera Active</span>
                  </div>

                  {/* Corners and Line UI */}
                  <div className="absolute inset-8 pointer-events-none border-[2px] border-white/20 rounded-2xl">
                    <div className="absolute top-[-2px] left-[-2px] w-12 h-12 border-t-[4px] border-l-[4px] border-blue rounded-tl-xl" />
                    <div className="absolute top-[-2px] right-[-2px] w-12 h-12 border-t-[4px] border-r-[4px] border-blue rounded-tr-xl" />
                    <div className="absolute bottom-[-2px] left-[-2px] w-12 h-12 border-b-[4px] border-l-[4px] border-blue rounded-bl-xl" />
                    <div className="absolute bottom-[-2px] right-[-2px] w-12 h-12 border-b-[4px] border-r-[4px] border-blue rounded-br-xl" />
                    <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue to-transparent animate-scan-line shadow-[0_0_15px_var(--color-blue)]" />
                  </div>

                  <div className="absolute bottom-4 left-0 right-0 text-center px-6">
                    <p className="text-white/80 text-[10px] font-bold uppercase tracking-widest drop-shadow-md">Align QR code within frame</p>
                  </div>
               </div>
            ) : !geofenceError && (
               <div className="w-full aspect-square rounded-[32px] overflow-hidden border-[3px] border-border shadow-sm relative bg-surface-2 transition-all">
                  <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-muted p-10 text-center">
                     <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-inner mb-2">
                        <Scan size={40} className="text-muted/40" />
                     </div>
                     <p className="text-[12px] font-bold uppercase tracking-wider opacity-60">Camera Standby</p>
                     <p className="text-[11px] font-medium leading-relaxed opacity-50">Choose a room and duration, then tap below to start the scanner</p>
                  </div>
                  {/* Corners and Line UI (Static) */}
                  <div className="absolute inset-8 pointer-events-none border-[1.5px] border-border rounded-2xl opacity-40">
                    <div className="absolute top-[-1px] left-[-1px] w-8 h-8 border-t-[2px] border-l-[2px] border-muted/30 rounded-tl-lg" />
                    <div className="absolute top-[-1px] right-[-1px] w-8 h-8 border-t-[2px] border-r-[2px] border-muted/30 rounded-tr-lg" />
                    <div className="absolute bottom-[-1px] left-[-1px] w-8 h-8 border-b-[2px] border-l-[2px] border-muted/30 rounded-bl-lg" />
                    <div className="absolute bottom-[-1px] right-[-1px] w-8 h-8 border-b-[2px] border-r-[2px] border-muted/30 rounded-br-lg" />
                  </div>
               </div>
            )}
            
            {!geofenceError && (
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    if (scanning) {
                      setScanning(false);
                      setError(null);
                    } else {
                      setScanning(true);
                    }
                  }}
                  disabled={loading}
                  className={cn(
                    "w-full py-4 rounded-[20px] flex items-center justify-center gap-3 font-bold text-[15px] transition-all outline-none active:scale-95",
                    loading && "bg-muted cursor-not-allowed",
                    !scanning && !loading && "bg-blue text-white shadow-[0_8px_24px_rgba(41,171,226,0.25)] hover:shadow-[0_12px_28px_rgba(41,171,226,0.35)]",
                    scanning && !loading && "bg-surface-2 border-1.5 border-border text-muted"
                  )}
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Validating...
                    </>
                  ) : scanning ? (
                    <>
                      <LogOut size={20} className="rotate-180" />
                      Close Scanner
                    </>
                  ) : (
                    <>
                      <Scan size={20} />
                      Open Camera Scanner
                    </>
                  )}
                </button>

                {scanning && !loading && (
                   <button
                     onClick={() => handleScan({ text: `ATLAS-ROOM:${selectedRoom?.id || 'lab1'}` })}
                     className="w-full py-2.5 text-[11px] font-bold text-blue/60 hover:text-blue uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                   >
                     <CheckCircle2 size={14} />
                     Bypass for testing (Simulate Scan)
                   </button>
                )}
              </div>
            )}

            {error && !geofenceError && (
              <div className="bg-danger/10 border-1.5 border-danger/25 rounded-xl p-3 flex items-start gap-3 text-danger text-[12px] animate-in slide-in-from-top-2">
                <XCircle size={18} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {loading && (
        <div className="absolute inset-0 bg-surface/80 backdrop-blur-sm z-[100] flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 border-4 border-blue border-t-transparent rounded-full animate-spin" />
          <div className="text-center">
            <h3 className="font-extrabold text-blue text-[18px]">Validating Space</h3>
            <p className="text-muted text-[12px] mt-1">ATLAS is checking space availability...</p>
          </div>
        </div>
      )}
    </div>
  );
}
