"use client";

import React from "react";
import { X, Sparkles, AlertCircle, Terminal, HelpCircle } from "lucide-react";

interface RightDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  context: any;
}

/**
 * RightDrawer: The Intelligence HUD. 
 * Contextual diagnostic overlay that provides AI-driven explanations and fixes.
 */
export function RightDrawer({ isOpen, onClose, context }: RightDrawerProps) {
  if (!isOpen || !context) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-[420px] bg-[#0b0f1a]/95 backdrop-blur-2xl border-l border-white/5 z-50 shadow-2xl flex flex-col pt-0 animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-[#8b5cf6]" />
          <h2 className="text-lg font-bold text-white tracking-tight">Intelligence HUD</h2>
        </div>
        <button 
          onClick={onClose} 
          className="p-2 rounded-lg hover:bg-white/5 text-slate-500 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
        {/* Context Breadcrumb */}
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Selected Context</span>
          <h3 className="text-sm font-bold text-white truncate">{context.testName}</h3>
        </div>

        {/* Diagnostic Analysis */}
        <section className="space-y-4">
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 critical-pulse">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle size={16} className="text-rose-400" />
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wide">Root Cause Analysis</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed italic">
              "{context.error || context.issue || "Analyzing failure signature..."}"
            </p>
          </div>
        </section>

        {/* Diagnostic Proof (Media) */}
        {(context.videoUrl || context.screenshotUrl) && (
          <section className="space-y-4">
             <div className="flex items-center gap-2 mb-2">
                <Sparkles size={14} className="text-[#8b5cf6]" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Diagnostic Proof</span>
             </div>
             
             <div className="rounded-2xl overflow-hidden border border-white/10 bg-black aspect-video relative group">
                {context.videoUrl ? (
                  <video 
                    src={`/api/artifacts/${context.videoUrl}`} 
                    controls 
                    className="w-full h-full object-cover"
                    poster={context.screenshotUrl ? `/api/artifacts/${context.screenshotUrl}` : undefined}
                  />
                ) : (
                  <img 
                    src={`/api/artifacts/${context.screenshotUrl}`} 
                    alt="Failure Screenshot" 
                    className="w-full h-full object-cover"
                  />
                )}
                
                {/* Cinema Mode Interaction Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                   <span className="text-[10px] font-black uppercase tracking-widest text-white bg-[#8b5cf6] px-4 py-2 rounded-full shadow-lg">
                      {context.videoUrl ? "Diagnostic Playback" : "Static Evidence"}
                   </span>
                </div>
             </div>
          </section>
        )}

        {/* Actionable Recommendations */}
        <section className="space-y-4">
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-[#8b5cf6]/30 transition-all group">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={16} className="text-[#8b5cf6]" />
              <span className="text-xs font-bold text-white uppercase tracking-widest">Recommended Fix</span>
            </div>
            
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              {context.recommendation || "System synthesizing healing strategy across historical executions..."}
            </p>

            <div className="flex flex-col gap-2">
              <button className="w-full py-3 rounded-xl bg-[#8b5cf6] text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#7c3aed] transition-all shadow-lg shadow-[#8b5cf6]/20 active:scale-[0.98]">
                Auto-Heal Selector
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button className="py-2.5 rounded-xl bg-white/5 border border-white/10 text-[10px] font-bold text-white hover:bg-white/10 transition-all">
                  Run Diagnostic
                </button>
                <button className="py-2.5 rounded-xl bg-white/5 border border-white/10 text-[10px] font-bold text-white hover:bg-white/10 transition-all">
                  Open Logs
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* AI Confidence Score */}
        <section className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
           <div className="flex items-center gap-2">
              <HelpCircle size={14} className="text-slate-500" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Confidence</span>
           </div>
           <span className="text-xs font-black text-[#8b5cf6]">94.2%</span>
        </section>
      </div>

      {/* Footer / Terminal Shortcut */}
      <div className="p-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-center">
         <div className="flex items-center gap-2 text-slate-500">
            <Terminal size={14} />
            <span className="text-[10px] font-medium uppercase tracking-widest">Press CMD+K for Command Center</span>
         </div>
      </div>
    </div>
  );
}
