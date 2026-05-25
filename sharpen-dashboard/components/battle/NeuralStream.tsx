"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Brain, ShieldAlert, Cpu } from "lucide-react";

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "info" | "neural" | "critical";
  message: string;
  subtext?: string;
  reasoning?: string;
}

interface NeuralStreamProps {
  logs: LogEntry[];
  isThinking?: boolean;
}

export function NeuralStream({ logs, isThinking }: NeuralStreamProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-black/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#8b5cf6] animate-pulse" />
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 flex items-center gap-2">
            <Terminal size={12} className="text-[#8b5cf6]" />
            Cortex Stream
          </h3>
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/10" />
          ))}
        </div>
      </div>

      {/* Log Feed */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-4 theme-scrollbar scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              className="space-y-1.5"
            >
              <div className="flex items-start gap-3">
                <span className="text-[9px] font-mono text-slate-600 mt-1 tabular-nums whitespace-nowrap">
                  [{log.timestamp}]
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {log.level === "neural" && <Brain size={12} className="text-[#8b5cf6]" />}
                    {log.level === "critical" && <ShieldAlert size={12} className="text-red-400 animate-pulse" />}
                    {log.level === "info" && <Cpu size={12} className="text-blue-400" />}
                    
                    <p className={`text-sm font-bold tracking-tight leading-tight ${
                      log.level === "critical" ? "text-red-400" : 
                      log.level === "neural" ? "text-violet-200" : "text-slate-300"
                    }`}>
                      {log.message}
                    </p>
                  </div>
                  {log.subtext && (
                    <p className="text-[11px] text-slate-500 font-medium ml-5 border-l border-white/10 pl-3 mt-1 italic">
                      {log.subtext}
                    </p>
                  )}

                  {log.reasoning && (
                    <div className="mt-2 ml-5 bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-xl p-3 shadow-inner">
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#8b5cf6] mb-1.5 flex items-center gap-2">
                        <Brain size={10} />
                        Tactical Reasoning
                      </p>
                      <p className="text-[11px] text-violet-200/80 leading-relaxed italic font-medium">
                        "{log.reasoning}"
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isThinking && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 ml-[58px] py-2"
          >
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                  className="w-1 h-1 rounded-full bg-[#8b5cf6]"
                />
              ))}
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#8b5cf6]/60 animate-pulse">
              Agent Thinking...
            </span>
          </motion.div>
        )}
      </div>

      {/* Terminal Footer */}
      <div className="px-6 py-3 border-t border-white/5 bg-white/[0.01] flex items-center justify-between">
        <div className="text-[9px] font-black uppercase tracking-widest text-slate-600">
          Sync Status: <span className="text-emerald-500/80">Active</span>
        </div>
        <div className="text-[9px] font-black uppercase tracking-widest text-slate-600">
          Node: <span className="text-blue-400/80">US-EAST-01</span>
        </div>
      </div>
    </div>
  );
}
