"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";

interface RoadmapEvent {
  quarter: string;
  feature: string;
  description: string;
}

interface EliteRoadmapProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  milestones: RoadmapEvent[];
}

export function EliteRoadmap({ title, description, icon, milestones }: EliteRoadmapProps) {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 space-y-12 animate-in fade-in zoom-in duration-1000">
      <div className="relative group">
         <div className="absolute -inset-4 bg-[var(--accent)]/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />
         <div className="relative w-24 h-24 rounded-[2.5rem] bg-[#0a0c14] border border-white/5 flex items-center justify-center text-[var(--accent)] shadow-2xl">
            {icon}
         </div>
      </div>

      <div className="text-center space-y-3 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 mb-2">
           <Sparkles size={12} className="text-[var(--accent)]" />
           <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent)]">Project Alpha Roadmap</span>
        </div>
        <h1 className="text-5xl font-black tracking-tight text-white italic">{title}</h1>
        <p className="text-base text-slate-400 font-medium leading-relaxed">
          {description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        {milestones.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:border-[var(--accent)]/20 transition-all group"
          >
             <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-4 group-hover:text-[var(--accent)] transition-colors">{m.quarter}</p>
             <h3 className="text-lg font-bold text-white mb-2">{m.feature}</h3>
             <p className="text-xs text-slate-500 leading-relaxed font-medium">{m.description}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-4 pt-8">
         <button className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-white text-black text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/5">
            Join the Beta Pulse
            <ArrowRight size={16} />
         </button>
         <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-700">Enterprise Access Tier Required</p>
      </div>
    </div>
  );
}
