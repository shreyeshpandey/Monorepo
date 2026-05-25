"use client";

import React from "react";
import { AlertTriangle, Activity, Zap } from "lucide-react";

interface FlakyUnit {
  testName: string;
  statusHistory: string[];
  flaky: boolean;
  failureRate: number;
}

interface FlakyMatrixProps {
  data: FlakyUnit[];
}

export function FlakyMatrix({ data }: FlakyMatrixProps) {
  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center bg-white/[0.02] border border-white/5 rounded-3xl">
        <Activity className="mx-auto text-slate-700 mb-4" size={32} />
        <h4 className="text-white text-sm font-bold mb-1">Architecture Stable</h4>
        <p className="text-slate-500 text-xs tracking-tight">No systemic flakiness detected by the Cortex in the current window.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2 px-2">
        <div className="flex items-center gap-2">
           <Zap size={16} className="text-[#8b5cf6]" />
           <span className="text-[10px] font-black uppercase tracking-widest text-[#8b5cf6]">Cortex Stability Index</span>
        </div>
        <span className="text-[10px] font-bold text-slate-500 uppercase">Drift Velocity</span>
      </div>

      <div className="grid gap-3">
        {data.map((unit, index) => (
          <div 
            key={`${unit.testName}-${index}`}
            className="group p-4 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-rose-500/30 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-xl ${unit.flaky ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'}`}>
                <AlertTriangle size={16} />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white group-hover:text-rose-400 transition-colors truncate max-w-[200px]">
                  {unit.testName}
                </h4>
                <div className="flex gap-1">
                  {unit.statusHistory.slice(-5).map((s, i) => (
                    <div 
                      key={i} 
                      className={`w-1.5 h-1.5 rounded-full ${s === 'passed' ? 'bg-emerald-500' : 'bg-rose-500'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm font-black text-white">{(unit.failureRate * 100).toFixed(1)}%</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Failure Freq</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
