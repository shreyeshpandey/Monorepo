"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Sparkles, Activity, ShieldCheck, BrainCircuit } from "lucide-react";
import { LogEntry } from "@/lib/types/run";

interface CommandCenterProps {
  logs: LogEntry[];
  isLive: boolean;
  activeTestName?: string;
}

/**
 * CommandCenter: The Live Execution HUD.
 * 
 * Re-imagined for the Legendary platform:
 * - Side-module integration.
 * - Deep Indigo/Purple glassmorphism.
 * - Real-time agentic reasoning (Intel) highlights.
 */
export function CommandCenter({ logs, isLive, activeTestName }: CommandCenterProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-[#0b0f1a]/80 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl relative group">
      {/* Dynamic Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-[var(--accent)]/[0.02] to-transparent opacity-50 scanline" />

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-white/[0.03]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
            <Terminal size={14} />
          </div>
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Mission Control</h3>
            <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest leading-none mt-0.5">
              {isLive ? 'Active Telemetry Stream' : 'Archive Synchronized'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
           {isLive && (
             <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Live</span>
             </div>
           )}
           <Activity size={14} className="text-slate-700" />
        </div>
      </div>

      {/* Active Context Bar (Intel) */}
      <AnimatePresence mode="wait">
        {activeTestName && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-6 py-3 bg-[var(--accent)]/5 border-b border-[var(--accent)]/10 flex items-center gap-3"
          >
            <BrainCircuit size={12} className="text-[var(--accent)]" />
            <span className="text-[10px] font-bold text-slate-300 truncate tracking-tight">
              Reasoning: <span className="text-white italic">{activeTestName}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terminal Stream */}
      <div 
        ref={scrollRef}
        className="flex-1 p-6 space-y-4 overflow-y-auto scroll-smooth custom-scrollbar relative z-10"
      >
        {logs.length === 0 && !isLive ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-700/50 italic space-y-3">
            <ShieldCheck size={32} className="opacity-10" />
            <p className="text-[10px] uppercase font-bold tracking-widest">Awaiting Mission Ignition...</p>
          </div>
        ) : (
          <div className="space-y-3 font-mono text-[11px] leading-relaxed">
            {logs.map((log, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex gap-4 group"
              >
                <span className="text-slate-700 shrink-0 select-none opacity-50 font-medium">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour12: false })}
                </span>
                <span className={`flex-1 break-words ${
                  log.type === 'error' ? 'text-rose-400 font-bold' :
                  log.type === 'success' ? 'text-emerald-400 font-bold' :
                  log.type === 'intel' ? 'text-indigo-300 italic' :
                  log.type === 'step' ? 'text-indigo-200' :
                  'text-slate-400'
                }`}>
                  {log.type === 'intel' && <Sparkles size={10} className="inline mr-2 text-[var(--accent)]" />}
                  {log.message}
                </span>
              </motion.div>
            ))}
            
            {isLive && (
              <div className="flex items-center gap-3 py-4 text-slate-600">
                <div className="flex gap-1">
                  <span className="w-1 h-1 bg-slate-700 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 h-1 bg-slate-700 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1 h-1 bg-slate-700 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.2em] opacity-40">Agent Thinking...</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Meta */}
      <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between">
         <span className="text-[8px] font-black text-slate-600 uppercase tracking-[0.3em]">Precision Orchestration v2.4</span>
         <div className="flex gap-1.5">
           <div className="w-1 h-1 rounded-full bg-slate-800" />
           <div className="w-1 h-1 rounded-full bg-slate-800" />
           <div className="w-1 h-1 rounded-full bg-slate-800" />
         </div>
      </div>
    </div>
  );
}
