import React from 'react';
import { User, LogEntry } from '../types';
import { cn } from '../lib/utils';
import { ArrowUpRight, ArrowDownLeft, Scan, CalendarDays } from 'lucide-react';

interface LogScreenProps {
  user: User | null;
  logs: LogEntry[];
}

export function LogScreen({ user, logs }: LogScreenProps) {
  const groupedLogs = logs.reduce((acc, log) => {
    if (!acc[log.date]) acc[log.date] = [];
    acc[log.date].push(log);
    return acc;
  }, {} as Record<string, LogEntry[]>);

  return (
    <div className="flex flex-col h-full bg-bg overflow-y-auto pb-24">
      <div className="bg-blue px-5 pt-8 pb-6 shrink-0 relative overflow-hidden">
        <div className="absolute top-[-30px] right-[-30px] w-32 h-32 bg-white/10 rounded-full" />
        <h2 className="text-[20px] font-extrabold text-white leading-none">Scan Logs</h2>
        <p className="text-[12px] text-white/70 mt-1.5">Activity history for {user?.name?.split(' ')[0]}</p>
      </div>

      <div className="p-4 flex flex-col gap-6">
        {Object.entries(groupedLogs).map(([date, logs]) => (
          <div key={date} className="flex flex-col gap-2.5">
            <h3 className="text-[10px] font-bold text-muted uppercase tracking-[1.5px] px-1 flex items-center gap-2">
              <CalendarDays size={12} strokeWidth={2.5} />
              {date}
            </h3>
            
            <div className="flex flex-col gap-2">
              {logs.map((log) => (
                <div key={log.id} className="bg-surface border-1.5 border-border rounded-2xl p-3.5 flex items-start gap-3.5 shadow-sm active:scale-[0.98] transition-all">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                    log.type === 'in' && "bg-success/10 text-success",
                    log.type === 'out' && "bg-danger/10 text-danger",
                    log.type === 'scan' && "bg-blue/10 text-blue"
                  )}>
                    {log.type === 'in' && <ArrowDownLeft size={20} />}
                    {log.type === 'out' && <ArrowUpRight size={20} />}
                    {log.type === 'scan' && <Scan size={20} />}
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="text-[14px] font-bold text-text">{log.roomName}</h4>
                      <span className="text-[10px] font-bold text-muted whitespace-nowrap">{log.time}</span>
                    </div>
                    <p className="text-[11px] text-muted font-medium mt-1 uppercase tracking-wide">{log.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {logs.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center gap-4 text-muted/30">
          <CalendarDays size={64} />
          <p className="text-[13px] font-bold">No activity logs found yet</p>
        </div>
      )}
    </div>
  );
}
