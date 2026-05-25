"use client";

import React from "react";
import { AlertCircle, Terminal, ChevronRight } from "lucide-react";
import { Failure, RunState } from "@/lib/types/run";

interface FailurePanelProps {
  failures: Failure[];
  state: RunState;
  onSelect: (failure: Failure) => void;
}

/**
 * FailurePanel: A high-density diagnostic portal for execution exceptions.
 * Triggers the Intelligence HUD context on selection.
 */
export function FailurePanel({ failures, state, onSelect }: FailurePanelProps) {
  const isExecuting = state === 'executing' || state === 'analyzing';

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center justify-between px-2">
         <h3 className="text-sm font-black uppercase tracking-widest text-slate-500">Live Exceptions</h3>
         <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
            {failures.length} Issues
         </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto scrollbar-hide">
        {failures.length === 0 && !isExecuting && (
           <div className="h-40 flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/5 bg-white/[0.01] text-slate-600">
              <span className="text-xs font-medium italic">No anomalies detected</span>
           </div>
        )}

        {isExecuting && failures.length === 0 && (
           <div className="h-40 flex flex-col items-center justify-center rounded-3xl bg-white/[0.02] border border-white/5 space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-[#8b5cf6] animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 animate-pulse">Scanning Telemetry...</span>
           </div>
        )}

        {failures.map((failure) => (
          <div 
            key={failure.id}
            onClick={() => onSelect(failure)}
            className="group p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-rose-500/30 hover:bg-rose-500/[0.02] transition-all cursor-pointer relative overflow-hidden active:scale-[0.98]"
          >
            {/* Critical Pulse Glow (Internal) */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex flex-col gap-3 relative z-10">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                   <AlertCircle size={14} className="text-rose-400" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white transition-colors">#{failure.id}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-600">{failure.timestamp}</span>
              </div>

              <h4 className="text-[13px] font-bold text-slate-200 line-clamp-1 italic group-hover:text-white">
                {failure.testName}
              </h4>

              <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed font-medium">
                {failure.error}
              </p>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2 text-slate-600">
                  <Terminal size={12} />
                  <span className="text-[10px] font-bold tracking-tight">Trace Available</span>
                </div>
                <ChevronRight size={14} className="text-slate-700 group-hover:text-rose-400 group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
