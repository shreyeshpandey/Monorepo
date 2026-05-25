import React from 'react';
import { 
  History, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ExternalLink,
  Target,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Coins,
  Cpu,
  RotateCcw
} from 'lucide-react';
import { motion } from 'framer-motion';

export interface MissionChronicle {
  missionId: string;
  requirement: string;
  url: string;
  startTime: string;
  endTime?: string;
  status: "success" | "failed" | "running";
  totalTokens?: number;
  totalCost?: number;
  isCompromised?: boolean;
}

interface MissionChronicleListProps {
  chronicles: MissionChronicle[];
  isLoading: boolean;
  onSelect?: (missionId: string) => void;
  onResume?: (missionId: string) => void;
}

export const MissionChronicleList: React.FC<MissionChronicleListProps> = ({ chronicles, isLoading, onSelect, onResume }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-40">
        <div className="h-10 w-10 border-4 border-white/10 border-t-[#8b5cf6] rounded-full animate-spin" />
        <p className="text-[10px] uppercase font-black tracking-widest text-slate-500">Syncing Sovereign Vault...</p>
      </div>
    );
  }

  if (chronicles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-20 border-2 border-dashed border-white/5 rounded-[3rem]">
        <History size={48} />
        <p className="text-[10px] uppercase font-black tracking-widest">No chronicles recorded in the ledger</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {chronicles.map((chronicle) => (
        <motion.div 
          key={chronicle.missionId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => onSelect?.(chronicle.missionId)}
          className="group p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-6 hover:bg-white/[0.04] hover:border-white/10 transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl ${
                chronicle.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 
                chronicle.status === 'failed' ? 'bg-rose-500/10 text-rose-400' : 
                'bg-blue-500/10 text-blue-400 animate-pulse'
              }`}>
                {chronicle.status === 'success' ? <CheckCircle2 size={20} /> : 
                 chronicle.status === 'failed' ? <XCircle size={20} /> : 
                 <Clock size={20} />}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{chronicle.missionId}</span>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    chronicle.status === 'success' ? 'bg-emerald-500' : 
                    chronicle.status === 'failed' ? 'bg-rose-500' : 'bg-blue-500'
                  }`} />
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{chronicle.status}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-400">
                <Clock size={12} className="text-[#8b5cf6]" />
                {new Date(chronicle.startTime).toLocaleTimeString('en-US')}
              </div>
              <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{new Date(chronicle.startTime).toLocaleDateString('en-US')}</span>
            </div>
          </div>

          <div className="space-y-4 relative z-10">
             <div className="flex items-start gap-4">
                <Target size={14} className="text-slate-600 mt-0.5 shrink-0" />
                <p className="text-sm font-medium text-slate-300 leading-relaxed italic">
                  "{chronicle.requirement}"
                </p>
             </div>
             
             <div className="flex items-center gap-3">
                <ExternalLink size={12} className="text-slate-700" />
                <span className="text-[10px] font-bold text-slate-500 tracking-tight truncate max-w-md">
                   {chronicle.url}
                </span>
             </div>
          </div>

          <div className="flex items-center justify-between pt-2 relative z-10 border-t border-white/5 mt-4">
             <div className="flex items-center gap-4">
                {/* Financial Telemetry */}
                <div className="flex items-center gap-2">
                   <Coins size={12} className="text-amber-400/60" />
                   <span className="text-[10px] font-black text-amber-500/80 tracking-widest uppercase">
                      ${chronicle.totalCost?.toFixed(4) || "0.0000"}
                   </span>
                </div>
                
                {/* Token Usage */}
                <div className="flex items-center gap-2">
                   <Cpu size={12} className="text-slate-600" />
                   <span className="text-[10px] font-black text-slate-500 tracking-widest uppercase">
                      {(chronicle.totalTokens || 0).toLocaleString('en-US')} <span className="opacity-40">tk</span>
                   </span>
                </div>

                {/* Integrity Status */}
                {chronicle.status !== 'running' && (
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${
                    chronicle.isCompromised 
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' 
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                  }`}>
                    {chronicle.isCompromised ? <ShieldAlert size={10} /> : <ShieldCheck size={10} />}
                    <span className="text-[8px] font-black uppercase tracking-[0.2em]">
                      {chronicle.isCompromised ? 'Compromised' : 'Verified'}
                    </span>
                  </div>
                )}

                {/* Resume Action */}
                {chronicle.status === 'failed' && onResume && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onResume(chronicle.missionId);
                    }}
                    className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 text-[#8b5cf6] hover:bg-[#8b5cf6] hover:text-white transition-all active:scale-95"
                  >
                    <RotateCcw size={10} />
                    <span className="text-[8px] font-black uppercase tracking-[0.2em]">Resume</span>
                  </button>
                )}
             </div>
             
             <div className="flex items-center gap-2 text-[#8b5cf6] text-[10px] font-black uppercase tracking-widest group-hover:gap-4 transition-all">
                Examine Sequence
                <ArrowRight size={14} />
             </div>
          </div>

          {/* Background Highlight */}
          <div className={`absolute inset-0 opacity-0 group-hover:opacity-[0.02] transition-opacity pointer-events-none ${
            chronicle.status === 'success' ? 'bg-emerald-500' : 
            chronicle.status === 'failed' ? 'bg-rose-500' : 'bg-blue-500'
          }`} />
        </motion.div>
      ))}
    </div>
  );
};
