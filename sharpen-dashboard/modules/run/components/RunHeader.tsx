"use client";

import React from "react";
import { RefreshCcw, Calendar, Clock, BarChart } from "lucide-react";
import { Run, RunState } from "@/lib/types/run";

interface RunHeaderProps {
  run: Run;
  state: RunState;
  onRetry: () => void;
}

/**
 * RunHeader: Contextual header for the Run Journey.
 * Provides high-level telemetry and state-aware primary actions.
 */
export function RunHeader({ run, state, onRetry }: RunHeaderProps) {
  const getStatusVisuals = (state: RunState) => {
    switch (state) {
      case 'executing': return { label: 'In Flight', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
      case 'analyzing': return { label: 'Thinking', color: 'text-[#8b5cf6]', bg: 'bg-[#8b5cf6]/10' };
      case 'critical': return { label: 'Critical', color: 'text-rose-400', bg: 'bg-rose-500/10' };
      case 'completed': return { label: 'Success', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
      default: return { label: 'Idle', color: 'text-slate-400', bg: 'bg-white/5' };
    }
  };

  const visuals = getStatusVisuals(state);

  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
      <div className="space-y-4">
        {/* Breadcrumb Context */}
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1 rounded-full border border-white/5 text-[10px] font-black uppercase tracking-widest ${visuals.bg} ${visuals.color}`}>
            {visuals.label}
          </div>
          <span className="text-slate-600 text-xs">/</span>
          <span className="text-slate-400 text-xs font-medium tracking-wide">Runs</span>
          <span className="text-slate-600 text-xs">/</span>
          <span className="text-slate-500 text-xs font-mono">{run.id}</span>
        </div>

        {/* Title & Metadata */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
            {run.name}
          </h1>
          <div className="flex flex-wrap items-center gap-6 text-slate-500">
            <div className="flex items-center gap-2">
              <Calendar size={14} />
              <span className="text-xs">Apr 21, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={14} />
              <span className="text-xs">{run.duration || 'Running...'}</span>
            </div>
            <div className="flex items-center gap-2">
              <BarChart size={14} />
              <span className="text-xs font-bold text-slate-400">{run.passRate}% Pass Rate</span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onRetry}
          disabled={state === 'executing' || state === 'analyzing'}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
        >
          <RefreshCcw size={14} className={state === 'executing' ? 'animate-spin' : ''} />
          Restart Journey
        </button>
        <button className="px-5 py-2.5 rounded-xl bg-[#8b5cf6] text-xs font-black uppercase tracking-widest text-white hover:bg-[#7c3aed] shadow-lg shadow-[#8b5cf6]/20 transition-all active:scale-95">
          Share Analysis
        </button>
      </div>
    </header>
  );
}
