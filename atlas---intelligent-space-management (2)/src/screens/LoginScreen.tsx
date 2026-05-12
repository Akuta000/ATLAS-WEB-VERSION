import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, GraduationCap, Eye, EyeOff } from 'lucide-react';
import { UserRole, User } from '../types';
import { cn } from '../lib/utils';

interface LoginScreenProps {
  onLogin: (user: User) => void;
  onBack: () => void;
}

export function LoginScreen({ onLogin, onBack }: LoginScreenProps) {
  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Mock login logic
    setTimeout(() => {
      if (email.endsWith('@bicol-u.edu.ph')) {
        onLogin({
          id: 'u1',
          name: 'Karl David Ocfemia',
          email,
          role,
          course: 'BSCS',
          year_level: 3,
          access_pass_id: 'ATL-20240017',
          notifications_enabled: true,
          total_sessions: 0
        });
      } else {
        setError('Use your institutional email (@bicol-u.edu.ph)');
        setLoading(false);
      }
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full bg-bg overflow-y-auto">
      <div className="bg-blue pt-11 px-6 pb-8">
        <button 
          onClick={onBack}
          className="bg-transparent border-none text-white/80 text-[13px] mb-4 flex items-center gap-1.5 outline-none"
        >
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-[26px] font-extrabold text-white leading-tight">Sign In</h2>
        <p className="text-[13px] text-white/65 mt-1">Use your institutional credentials</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-6 pt-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-muted uppercase tracking-wider">Institutional Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="username@bicol-u.edu.ph"
              className="w-full p-4 bg-surface border-[1.5px] border-border rounded-xl text-text text-[14px] outline-none focus:border-blue transition-colors"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5 relative">
            <label className="text-[11px] font-bold text-muted uppercase tracking-wider">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-4 bg-surface border-[1.5px] border-border rounded-xl text-text text-[14px] outline-none focus:border-blue transition-colors"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-danger/10 border-[1.5px] border-danger/25 rounded-xl p-3 text-danger text-[13px]">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={cn(
            "w-full py-4 rounded-[14px] bg-blue text-white font-bold text-[15px] shadow-[0_4px_14px_rgba(41,171,226,0.35)] active:scale-95 transition-all outline-none",
            loading && "opacity-60 pointer-events-none"
          )}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
