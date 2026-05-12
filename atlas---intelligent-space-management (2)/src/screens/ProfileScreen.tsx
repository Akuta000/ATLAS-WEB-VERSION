import React, { useState } from 'react';
import { User } from '../types';
import { cn } from '../lib/utils';
import { 
  Bell, 
  UserPen, 
  ShieldCheck, 
  HelpCircle, 
  LogOut, 
  ChevronRight, 
  History,
  CheckCircle2,
  AlertCircle,
  Scan
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileScreenProps {
  user: User | null;
  setUser: (user: User) => void;
  onLogout: () => void;
  onOpenTestScan: () => void;
}

export function ProfileScreen({ user, setUser, onLogout, onOpenTestScan }: ProfileScreenProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [course, setCourse] = useState(user?.course || '');
  const [yearLevel, setYearLevel] = useState(user?.year_level || 1);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState(user?.notifications_enabled || false);

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      if (user) {
        setUser({ ...user, name, course, year_level: yearLevel });
      }
      setIsEditing(false);
      setLoading(false);
    }, 800);
  };

  return (
    <div className="flex flex-col h-full bg-bg overflow-y-auto pb-24">
      {/* Header */}
      <div className="bg-blue pb-10 flex-shrink-0 relative overflow-hidden">
        <div className="absolute top-[-30px] right-[-30px] w-40 h-40 bg-white/5 rounded-full" />
        <div className="pt-10 px-5 flex flex-col items-center gap-2.5 relative z-10">
          <div className="w-[72px] h-[72px] bg-orange rounded-full flex items-center justify-center text-[28px] font-extrabold text-white shadow-[0_6px_20px_rgba(255,107,26,0.4)]">
            {user?.name?.[0] || 'U'}
          </div>
          <h2 className="text-[20px] font-extrabold text-white tracking-tight">{user?.name}</h2>
          <div className="px-4 py-1.5 rounded-full bg-white/20 border border-white/20 text-white text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm">
            {user?.role}
          </div>
          <div className="text-[12px] text-white/60 font-medium">{user?.email}</div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-5 -mt-6 relative z-20 flex gap-0 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden shadow-lg mx-5">
        <div className="flex-1 py-4 text-center border-r border-white/10">
          <div className="text-[20px] font-extrabold text-blue leading-none">{user?.total_sessions || 0}</div>
          <div className="text-[9px] font-bold text-muted uppercase tracking-wider mt-1 opacity-70">Sessions</div>
        </div>
        <div className="flex-1 py-4 text-center border-r border-white/10">
          <div className="text-[20px] font-extrabold text-orange leading-none">0</div>
          <div className="text-[9px] font-bold text-muted uppercase tracking-wider mt-1 opacity-70">Rooms</div>
        </div>
        <div className="flex-1 py-4 text-center">
          <div className="text-[20px] font-extrabold text-success leading-none">0h</div>
          <div className="text-[9px] font-bold text-muted uppercase tracking-wider mt-1 opacity-70">Hours</div>
        </div>
      </div>

      {/* Access Pass Card */}
      <div className="mx-4 mt-6 bg-surface border-1.5 border-border rounded-2xl p-4 flex gap-4 items-center shadow-sm">
        <div className="w-16 h-16 bg-text rounded-xl p-1.5 grid grid-cols-7 grid-rows-7 gap-[1px] shrink-0">
          {Array(49).fill(0).map((_, i) => (
            <div key={i} className={cn("rounded-[0.5px]", Math.random() > 0.5 ? "bg-white" : "bg-transparent")} />
          ))}
        </div>
        <div className="flex-1">
          <div className="text-[10px] font-bold text-muted uppercase tracking-wider">Access Pass ID</div>
          <div className="text-[14px] font-mono font-bold text-text my-1 uppercase">{user?.access_pass_id}</div>
          <div className="flex items-center gap-1.5 text-[11px] text-success font-bold">
            <CheckCircle2 size={12} /> Valid Pass
          </div>
        </div>
      </div>

      {/* Settings Section */}
      <div className="mt-8 px-4 flex flex-col gap-2">
        <h3 className="text-[10px] font-bold text-muted uppercase tracking-[1.5px] px-2 mb-2">Account Settings</h3>
        
        {/* QR Test Tool */}
        <button 
          onClick={onOpenTestScan}
          className="bg-blue/5 border-1.5 border-blue/20 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm text-left outline-none active:scale-[0.98] transition-all group"
        >
           <div className="w-9 h-9 bg-blue rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue/20 group-hover:bg-blue/90 transition-colors">
             <Scan size={18} />
           </div>
           <div className="flex-1">
             <div className="text-[14px] font-bold text-text tracking-tight">QR Code Test Runner</div>
             <div className="text-[11px] text-blue font-bold tracking-wide uppercase opacity-70">Development Tool</div>
           </div>
           <ChevronRight size={20} className="text-blue/40" />
        </button>

        {/* Notifications Toggle */}
        <div className="bg-surface border-1.5 border-border rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
           <div className="w-9 h-9 bg-blue-light rounded-xl flex items-center justify-center text-blue shrink-0">
             <Bell size={18} />
           </div>
           <div className="flex-1">
             <div className="text-[14px] font-bold text-text">Notifications</div>
             <div className="text-[11px] text-muted font-medium">Alerts for session expiry</div>
           </div>
           <button 
             onClick={() => setNotifications(!notifications)}
             className={cn(
               "w-10 h-5.5 rounded-full relative transition-all duration-300 outline-none",
               notifications ? "bg-blue" : "bg-border"
             )}
           >
             <div className={cn(
               "absolute top-0.5 bottom-0.5 w-4.5 h-4.5 bg-white rounded-full transition-all duration-300",
               notifications ? "left-[19px]" : "left-0.5"
             )} />
           </button>
        </div>

        {/* Edit Profile List Item */}
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="bg-surface border-1.5 border-border rounded-2xl p-4 flex items-center gap-3.5 shadow-sm text-left outline-none active:scale-[0.98] transition-all"
        >
           <div className="w-9 h-9 bg-blue-light rounded-xl flex items-center justify-center text-blue shrink-0">
             <UserPen size={18} />
           </div>
           <div className="flex-1">
             <div className="text-[14px] font-bold text-text tracking-tight">Edit Profile</div>
             <div className="text-[11px] text-muted font-medium">Update account info</div>
           </div>
           <ChevronRight size={20} className={cn("text-muted transition-transform", isEditing && "rotate-90")} />
        </button>

        {/* Expandable Edit Form */}
        <AnimatePresence>
          {isEditing && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-surface border-1.5 border-blue/40 rounded-2xl p-4 pt-0 shadow-inner flex flex-col gap-4"
            >
              <div className="h-[1px] bg-border/50 mb-2" />
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Full Name</label>
                <input 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 bg-surface-2 border border-border rounded-xl text-[13px] font-bold outline-none focus:border-blue"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Course / Program</label>
                <input 
                  value={course} 
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full p-3 bg-surface-2 border border-border rounded-xl text-[13px] font-bold outline-none focus:border-blue"
                />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleSave}
                  disabled={loading}
                  className="flex-1 bg-blue text-white py-3 rounded-xl font-bold text-[13px] shadow-[0_4px_12px_rgba(41,171,226,0.25)]"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-surface-2 text-muted py-3 rounded-xl font-bold text-[13px]"
                >
                  Discard
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Other Items */}
        {[
          { icon: ShieldCheck, color: 'success', label: 'Privacy & Security' },
          { icon: HelpCircle, color: 'blue', label: 'Help & Support' },
          { icon: LogOut, color: 'danger', label: 'Sign Out', onClick: onLogout },
        ].map((item, idx) => (
          <button 
            key={idx}
            onClick={item.onClick}
            className="bg-surface border-1.5 border-border rounded-2xl p-4 flex items-center gap-3.5 shadow-sm text-left outline-none active:scale-[0.98] transition-all"
          >
             <div className={cn(
               "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
               item.color === 'success' && "bg-success/10 text-success",
               item.color === 'blue' && "bg-blue-light text-blue",
               item.color === 'danger' && "bg-danger/10 text-danger"
             )}>
               <item.icon size={18} />
             </div>
             <div className="flex-1">
               <div className="text-[14px] font-bold text-text tracking-tight">{item.label}</div>
             </div>
             <ChevronRight size={20} className="text-muted" />
          </button>
        ))}
      </div>
      
      <div className="mt-8 text-center px-10">
        <p className="text-[10px] text-muted leading-relaxed uppercase tracking-[1px] opacity-40">
          Powered by CSD Â· Bicol University Polangui<br />
          Version 2.4.0 (Beta)
        </p>
      </div>
    </div>
  );
}
