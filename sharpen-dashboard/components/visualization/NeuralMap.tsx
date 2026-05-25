"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Zap, 
  BrainCircuit, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  Activity,
  Cpu,
  Search
} from 'lucide-react';
import { NeuralNode } from './NeuralNode';

/**
 * NeuralMap: The live cognitive engine visualization.
 */
export const NeuralMap = ({ showInternalHeading = true }: { showInternalHeading?: boolean }) => {
  const [activePulse, setActivePulse] = useState<string | null>(null);
  
  // Simulated cognitive loop activity
  useEffect(() => {
    const interval = setInterval(() => {
      const nodes = ['cortex', 'nexus', 'guardian', 'wisdom', 'inputs'];
      const randomNode = nodes[Math.floor(Math.random() * nodes.length)];
      setActivePulse(randomNode);
      setTimeout(() => setActivePulse(null), 2000);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-[700px] rounded-[4rem] bg-[#0a0c14]/50 border border-white/5 overflow-hidden backdrop-blur-3xl shadow-2xl">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-[0.03]" 
           style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* SVG Connection Layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="1" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.2" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Neural Edges */}
        <NeuralEdge start={[50, 50]} end={[25, 25]} active={activePulse === 'inputs' || activePulse === 'cortex'} />
        <NeuralEdge start={[50, 50]} end={[75, 25]} active={activePulse === 'nexus' || activePulse === 'cortex'} />
        <NeuralEdge start={[50, 50]} end={[25, 75]} active={activePulse === 'guardian' || activePulse === 'cortex'} />
        <NeuralEdge start={[50, 50]} end={[75, 75]} active={activePulse === 'wisdom' || activePulse === 'cortex'} />
      </svg>

      {/* Central Hub: Cortex */}
      <NeuralNode 
        id="cortex"
        label="The Cortex"
        icon={BrainCircuit}
        x={50}
        y={50}
        status={activePulse === 'cortex' ? 'thinking' : 'idle'}
        description="The central cognitive processor. Orchestrates requirement mapping and autonomous healing protocols."
        onHoverStart={() => setActivePulse('cortex')}
        onHoverEnd={() => setActivePulse(null)}
      />

      {/* Input Node: Requirements */}
      <NeuralNode 
        id="inputs"
        label="Mission Inputs"
        icon={Search}
        x={25}
        y={25}
        status={activePulse === 'inputs' ? 'active' : 'idle'}
        description="Requirement ingestion and semantic normalization layer."
        onHoverStart={() => setActivePulse('inputs')}
        onHoverEnd={() => setActivePulse(null)}
      />

      {/* Satellite Node: Nexus */}
      <NeuralNode 
        id="nexus"
        label="The Nexus"
        icon={Zap}
        x={75}
        y={25}
        status={activePulse === 'nexus' ? 'active' : 'idle'}
        description="The high-fidelity execution engine. Powered by the Vibium-BiDi AI-native driver for real-time browser orchestration and autonomous navigation."
        onHoverStart={() => setActivePulse('nexus')}
        onHoverEnd={() => setActivePulse(null)}
      />

      {/* Satellite Node: Guardian */}
      <NeuralNode 
        id="guardian"
        label="The Guardian"
        icon={ShieldCheck}
        x={25}
        y={75}
        status={activePulse === 'guardian' ? 'active' : 'idle'}
        description="The proactive watchtower. Schedules mission clusters and enforces platform-wide quality governance."
        onHoverStart={() => setActivePulse('guardian')}
        onHoverEnd={() => setActivePulse(null)}
      />

      {/* Satellite Node: Wisdom */}
      <NeuralNode 
        id="wisdom"
        label="Memory Bank"
        icon={Sparkles}
        x={75}
        y={75}
        status={activePulse === 'wisdom' ? 'active' : 'idle'}
        description="The long-term cognitive repository. Stores successful patches and 'Wisdom' for zero-inference recall."
        onHoverStart={() => setActivePulse('wisdom')}
        onHoverEnd={() => setActivePulse(null)}
      />

      {/* Vibium-BiDi Core Badge */}
      <div className="absolute bottom-12 left-12 z-10">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-1"
        >
          <p className="text-[8px] font-black uppercase tracking-[0.4em] text-slate-600">Operational Core</p>
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
            <div className="relative">
              <div className="w-2 h-2 rounded-full bg-[#8b5cf6] animate-ping absolute inset-0" />
              <div className="w-2 h-2 rounded-full bg-[#8b5cf6] relative z-10" />
            </div>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">Vibium-BiDi <span className="text-[#8b5cf6]">Active</span></span>
          </div>
        </motion.div>
      </div>

      {/* HUD Overlay */}
      <div className="absolute top-12 left-12 space-y-1 z-10 pointer-events-none">
         <div className="flex items-center gap-2 text-[#8b5cf6]">
            <Activity size={14} className="animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Cognitive Pulse Active</span>
         </div>
         {showInternalHeading && (
           <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase">The Neural <span className="text-[#8b5cf6]">Map</span></h3>
         )}
      </div>

      <div className="absolute top-8 right-8 z-10">
         <div className="px-4 py-2.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-4 backdrop-blur-xl">
            <div className="space-y-0.5">
               <p className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Synapses</p>
               <p className="text-sm font-black text-white tabular-nums">14,204 <span className="text-[8px] text-slate-600 uppercase">today</span></p>
            </div>
            <div className="h-6 w-px bg-white/10" />
            <div className="space-y-0.5">
               <p className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Cog. Load</p>
               <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black text-emerald-400 tabular-nums">4.2%</span>
                  <div className="w-8 h-1 bg-white/5 rounded-full overflow-hidden">
                     <div className="h-full w-1/3 bg-emerald-500/50 rounded-full" />
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

const NeuralEdge = ({ start, end, active }: { start: [number, number], end: [number, number], active: boolean }) => {
  return (
    <g>
      <motion.line
        x1={`${start[0]}%`}
        y1={`${start[1]}%`}
        x2={`${end[0]}%`}
        y2={`${end[1]}%`}
        stroke="rgba(139, 92, 246, 0.1)"
        strokeWidth="2"
      />
      {active && (
        <motion.line
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, repeat: Infinity }}
          x1={`${start[0]}%`}
          y1={`${start[1]}%`}
          x2={`${end[0]}%`}
          y2={`${end[1]}%`}
          stroke="url(#edgeGradient)"
          strokeWidth="3"
          filter="url(#glow)"
        />
      )}
      {/* Data Particle */}
      {active && (
        <motion.circle
          r="3"
          fill="#8b5cf6"
          initial={{ offsetDistance: "0%", opacity: 0 }}
          animate={{ 
            offsetDistance: "100%", 
            opacity: [0, 1, 1, 0],
            scale: [0.5, 1, 1, 0.5]
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          style={{ offsetPath: `path('M ${start[0]} ${start[1]} L ${end[0]} ${end[1]}')` }}
        />
      )}
    </g>
  );
};
