import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface NeuralNodeProps {
  id: string;
  label: string;
  icon: LucideIcon;
  x: number;
  y: number;
  status?: 'idle' | 'active' | 'thinking' | 'error';
  description?: string;
  onClick?: () => void;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
}

export const NeuralNode: React.FC<NeuralNodeProps> = ({ 
  id, 
  label, 
  icon: Icon, 
  x, 
  y, 
  status = 'idle',
  description,
  onClick,
  onHoverStart,
  onHoverEnd
}) => {
  const getStatusColor = () => {
    switch (status) {
      case 'active': return 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]';
      case 'thinking': return 'bg-[#8b5cf6] shadow-[0_0_20px_rgba(139,92,246,0.4)]';
      case 'error': return 'bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.4)]';
      default: return 'bg-slate-700 shadow-none';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.1 }}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      onClick={onClick}
      style={{ left: `${x}%`, top: `${y}%` }}
      className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group"
    >
      {/* Outer Halo */}
      <div className={`absolute inset-0 -m-3 rounded-full opacity-20 group-hover:opacity-40 transition-opacity ${getStatusColor()}`} />
      
      {/* Node Body */}
      <div className="relative w-14 h-14 rounded-2xl bg-[#0a0c14] border border-white/10 flex items-center justify-center overflow-hidden group-hover:border-[#8b5cf6]/50 transition-all">
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#8b5cf6] via-transparent to-transparent animate-pulse" />
        </div>

        <Icon size={20} className={`transition-colors ${status === 'idle' ? 'text-slate-500' : 'text-white'}`} />
      </div>

      {/* Label */}
      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-center whitespace-nowrap">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white italic">{label}</p>
        <div className="flex items-center justify-center gap-1 mt-1">
          <div className={`w-1 h-1 rounded-full ${getStatusColor()} ${status === 'thinking' ? 'animate-pulse' : ''}`} />
          <span className="text-[7px] font-bold text-slate-500 uppercase tracking-widest">{status}</span>
        </div>
      </div>

      {/* Tooltip on Hover */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-6 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <div className="bg-[#0f172a] border border-white/10 p-3 rounded-2xl shadow-2xl min-w-[160px]">
           <p className="text-[10px] text-slate-400 font-medium leading-relaxed italic">
             {description || "Neural entity awaiting mission telemetry."}
           </p>
        </div>
        <div className="w-2 h-2 bg-[#0f172a] border-r border-b border-white/10 rotate-45 mx-auto -mt-1" />
      </div>
    </motion.div>
  );
};
