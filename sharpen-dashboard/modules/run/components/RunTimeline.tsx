"use client";

import React from "react";
import { CheckCircle2, Clock, PlayCircle, AlertCircle } from "lucide-react";
import { RunStep, RunState } from "@/lib/types/run";

interface RunTimelineProps {
  steps: RunStep[];
  state: RunState;
}

/**
 * RunTimeline: High-fidelity progressive execution visualization.
 * Animates strictly based on the RunState lifecycle to reflect agentic movement.
 */
export function RunTimeline({ steps, state }: RunTimelineProps) {
  const getStepIcon = (status: RunStep['status']) => {
    switch (status) {
      case 'success': return <CheckCircle2 size={16} className="text-emerald-400" />;
      case 'failed': return <AlertCircle size={16} className="text-rose-400" />;
      case 'active': return <PlayCircle size={16} className="text-[#8b5cf6] animate-pulse" />;
      default: return <Clock size={16} className="text-slate-600" />;
    }
  };

  return (
    <div className={`p-8 rounded-[2rem] panel-glass transition-all duration-700 ${state === 'analyzing' ? 'thinking-glow' : ''}`}>
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Execution Journey</h3>
        <div className="flex items-center gap-2">
           <span className="text-[10px] font-bold text-slate-400">Environment settled</span>
           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        </div>
      </div>

      <div className="relative flex flex-col gap-6">
        {/* Step List */}
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          return (
            <div key={step.id} className="relative flex items-start gap-4 group">
              {/* Vertical Line Connector */}
              {!isLast && (
                <div className={`absolute left-[7px] top-[24px] w-[2px] h-[calc(100%+8px)] ${
                  step.status === 'success' ? 'bg-emerald-500/20' : 'bg-white/5'
                }`} />
              )}

              {/* Icon Container */}
              <div className={`relative z-10 w-4 h-4 mt-0.5 flex items-center justify-center`}>
                {getStepIcon(step.status)}
              </div>

              {/* Step Content */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-0.5">
                  <span className={`text-sm font-bold tracking-tight transition-colors ${
                    step.status === 'active' ? 'text-white' : 
                    step.status === 'success' ? 'text-slate-200' : 'text-slate-500'
                  }`}>
                    {step.label}
                  </span>
                  {step.timestamp && (
                    <span className="text-[10px] font-mono text-slate-600">{step.timestamp}</span>
                  )}
                </div>
                {step.status === 'active' && (
                   <p className="text-[11px] text-[#8b5cf6] animate-pulse font-medium">
                      Agent synthesizing current DOM state...
                   </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
