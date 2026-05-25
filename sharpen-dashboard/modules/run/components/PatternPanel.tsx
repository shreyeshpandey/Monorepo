"use client";

import React from "react";
import { BarChart3, Fingerprint, ChevronRight } from "lucide-react";
import { Pattern } from "@/lib/types/run";

interface PatternPanelProps {
  patterns: Pattern[];
  onSelect: (pattern: any) => void;
}

/**
 * PatternPanel: Visualizes systemic failure groupings.
 * Groups raw errors into high-level signatures to support "Management by Exception".
 */
export function PatternPanel({ patterns, onSelect }: PatternPanelProps) {
  return (
    <div className="flex flex-col space-y-4">
      <div className="flex items-center justify-between px-2">
         <h3 className="text-sm font-black uppercase tracking-widest text-slate-500">Systemic Signatures</h3>
         <BarChart3 size={16} className="text-slate-600" />
      </div>

      <div className="space-y-3">
        {patterns.map((pattern, idx) => (
          <div 
            key={idx}
            onClick={() => onSelect(pattern)}
            className="group p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-[#8b5cf6]/20 transition-all cursor-pointer flex items-center justify-between active:scale-[0.98]"
          >
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-2xl bg-[#8b5cf6]/5 flex items-center justify-center text-[#8b5cf6] border border-[#8b5cf6]/10">
                  <Fingerprint size={20} />
               </div>
               <div className="space-y-0.5">
                  <h4 className="text-[13px] font-bold text-white tracking-tight">{pattern.issue}</h4>
                  <p className="text-[10px] text-slate-500 font-medium">Affecting {pattern.testName}</p>
               </div>
            </div>

            <div className="flex items-center gap-4">
               <div className="text-right">
                  <p className="text-sm font-black text-rose-400">{pattern.occurrences}</p>
                  <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest leading-none">Hits</p>
               </div>
               <ChevronRight size={14} className="text-slate-700 group-hover:text-white transition-all transform group-hover:translate-x-0.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
