"use client";

import React from "react";
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import { Recommendation } from "@/lib/types/run";

interface RecommendationPanelProps {
  recommendations: Recommendation[];
}

/**
 * RecommendationPanel: Decision-Driven UI for autonomous healing.
 * Translates diagnostics into prioritized human-level advice.
 */
export function RecommendationPanel({ recommendations }: RecommendationPanelProps) {
  return (
    <div className="flex flex-col space-y-4">
      <div className="flex items-center justify-between px-2">
         <h3 className="text-sm font-black uppercase tracking-widest text-slate-500">Healing Recommendations</h3>
         <Sparkles size={16} className="text-[#8b5cf6]" />
      </div>

      <div className="space-y-3">
        {recommendations.map((rec, idx) => {
          const isHigh = rec.priority === 'high';
          return (
            <div 
              key={idx}
              className={`group p-6 rounded-[2rem] border transition-all relative overflow-hidden ${
                isHigh 
                ? 'bg-[#8b5cf6]/5 border-[#8b5cf6]/20 hover:border-[#8b5cf6]/40' 
                : 'bg-white/[0.02] border-white/5 hover:border-white/10'
              }`}
            >
              {isHigh && (
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                   <ShieldCheck size={48} className="text-[#8b5cf6]" />
                </div>
              )}

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${isHigh ? 'bg-[#8b5cf6] animate-pulse' : 'bg-slate-500'}`} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{rec.testName}</span>
                   </div>
                   <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
                     isHigh ? 'bg-[#8b5cf6]/10 border-[#8b5cf6]/20 text-[#8b5cf6]' : 'bg-white/5 border-white/10 text-slate-500'
                   }`}>
                     {rec.priority} Priority
                   </span>
                </div>

                <p className="text-[13px] font-bold text-white leading-relaxed italic">
                  "{rec.recommendation}"
                </p>

                <button className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                  isHigh ? 'text-[#8b5cf6] hover:text-white' : 'text-slate-500 hover:text-white'
                }`}>
                  Configure Auto-Heal Strategy <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
