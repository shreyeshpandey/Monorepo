"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { EmptyState } from "@/components/async-states";
import { 
  Zap, 
  Search, 
  Activity, 
  Sparkles, 
  Terminal,
  ShieldCheck
} from "lucide-react";

interface ExecutionSummary {
  id: string;
  timestamp: string;
  summary: { total: number; passed: number; failed: number; recovered: number };
}

export default function InvestigationHub() {
  const router = useRouter();
  const [executions, setExecutions] = useState<ExecutionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/chronicles")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setExecutions(data.map(d => ({
            ...d,
            id: d.id || d.missionId,
            timestamp: d.timestamp || d.startTime || new Date().toISOString()
          })));
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch history:", err);
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-1000">
      <header className="px-2">
        <div className="flex items-center gap-2 text-[#8b5cf6] mb-2">
          <Search size={16} />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Nexus Discovery Stream</span>
        </div>
        <h1 className="text-4xl font-black tracking-tight text-white italic">
           Nexus <span className="text-[var(--accent)]">Lab</span>
        </h1>
        <p className="text-sm font-medium text-slate-500 mt-2">
           Explore individual chronicle telemetry and AI-driven failure diagnostics.
        </p>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-40 opacity-40">
          <div className="h-10 w-10 border-4 border-[var(--accent)]/20 border-t-[var(--accent)] rounded-full animate-spin mb-4" />
          <p className="text-xs uppercase font-black tracking-[0.3em]">Synchronizing Real-Time Feeds...</p>
        </div>
      ) : executions.length === 0 ? (
        <EmptyState 
          title="Investigation Vault Empty"
          description="No journeys have been orchestrated yet. Trigger a mission from the Launchpad to begin."
          ctaHref="/"
          ctaLabel="Go to Launchpad"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          {executions.map((run, i) => {
            const date = new Date(run.timestamp);
            const formattedDate = new Intl.DateTimeFormat('en-US', {
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            }).format(date);
            
            const summary = run.summary || { failed: 0, passed: 0, total: 1, recovered: 0 };
            const isFailed = summary.failed > 0;
            const health = (summary.passed / (summary.total || 1)) * 100;

            return (
              <motion.div
                key={`${run.id}-${i}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group p-8 rounded-[3rem] bg-[#0a0c14]/50 border border-white/5 hover:border-[#8b5cf6]/40 transition-all duration-500 relative overflow-hidden backdrop-blur-xl"
              >
                {/* Background ID */}
                <div className="absolute -bottom-4 -right-4 text-9xl font-black text-white/[0.02] select-none uppercase -rotate-12 pointer-events-none">
                   {run.id.slice(0, 4)}
                </div>

                <div className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${isFailed ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`} />
                        <div>
                           <p className="text-lg font-black text-white italic leading-tight uppercase tracking-tight">Mission {run.id}</p>
                           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{formattedDate}</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <p className={`text-2xl font-black tracking-tighter ${health > 90 ? 'text-emerald-400' : 'text-rose-400'}`}>{health.toFixed(0)}%</p>
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-600">Health Pulse</p>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                        <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Pass Ratio</p>
                        <div className="flex items-baseline gap-1">
                           <span className="text-xl font-black text-white">{summary.passed}</span>
                           <span className="text-[10px] font-bold text-slate-600">/ {summary.total}</span>
                        </div>
                     </div>
                     <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                        <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">AI Recoveries</p>
                        <div className="flex items-center gap-2">
                           <span className="text-xl font-black text-fuchsia-400">{summary.recovered || 0}</span>
                           <Sparkles size={14} className="text-fuchsia-500/50" />
                        </div>
                     </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                     <button 
                        onClick={() => router.push(`/chronicles/${run.id}`)}
                        className="flex-1 py-4 rounded-2xl bg-[#8b5cf6] text-white text-[11px] font-black uppercase tracking-widest shadow-xl shadow-[#8b5cf6]/20 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                     >
                        <Zap size={14} className="fill-current" />
                        Investigate HUD
                     </button>
                     <button 
                        onClick={() => router.push(`/chronicles`)}
                        className="p-4 rounded-2xl bg-white/5 border border-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-all"
                        title="View in Archive"
                     >
                        <Activity size={16} />
                     </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
