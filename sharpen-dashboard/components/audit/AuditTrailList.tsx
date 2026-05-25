import React from 'react';
import { 
  History, 
  ShieldCheck, 
  Play, 
  FileText, 
  Zap, 
  Clock, 
  User, 
  Cpu,
  BrainCircuit,
  AlertTriangle,
  Fingerprint
} from 'lucide-react';

export interface AuditEvent {
  id: string;
  type: string;
  entityId: string;
  message: string;
  timestamp: string;
  actor: 'System' | 'Human';
}

interface AuditTrailListProps {
  logs: AuditEvent[];
  isLoading: boolean;
  layout?: 'compact' | 'full';
}

export const AuditTrailList: React.FC<AuditTrailListProps> = ({ logs, isLoading, layout = 'full' }) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'PATCH_APPROVED': return <ShieldCheck className="text-emerald-400" size={16} />;
      case 'MISSION_STARTED': return <Play className="text-blue-400" size={16} />;
      case 'BRIEFING_EXPORTED': return <FileText className="text-amber-400" size={16} />;
      case 'BASELINE_CERTIFIED': return <Zap className="text-[#8b5cf6]" size={16} />;
      case 'COGNITIVE_RECALL': return <BrainCircuit className="text-fuchsia-400" size={16} />;
      case 'TOKEN_THRESHOLD': return <AlertTriangle className="text-rose-400" size={16} />;
      case 'HEAL_FAILED': return <AlertTriangle className="text-rose-500" size={16} />;
      case 'USER_OVERRIDE': return <Fingerprint className="text-amber-500" size={16} />;
      default: return <History className="text-slate-400" size={16} />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-40">
        <div className="h-10 w-10 border-4 border-white/10 border-t-[#8b5cf6] rounded-full animate-spin" />
        <p className="text-[10px] uppercase font-black tracking-widest text-slate-500">Recalling Neural Logs...</p>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-20">
        <History size={48} />
        <p className="text-[10px] uppercase font-black tracking-widest">No events recorded in the Sovereign Stream</p>
      </div>
    );
  }

  return (
    <div className={`grid gap-4 ${layout === 'full' ? 'grid-cols-1' : 'grid-cols-1'}`}>
      {logs.map((log) => (
        <div 
          key={log.id} 
          className={`group p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 space-y-4 hover:bg-white/[0.04] hover:border-white/10 transition-all relative overflow-hidden`}
        >
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                {getIcon(log.type)}
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-white uppercase tracking-widest">{log.type.replace(/_/g, ' ')}</span>
                <span className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-0.5">Entity: {log.entityId}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500">
                <Clock size={10} />
                {new Date(log.timestamp).toLocaleTimeString()}
              </div>
              <span className="text-[8px] font-medium text-slate-700">{new Date(log.timestamp).toLocaleDateString()}</span>
            </div>
          </div>
          
          <p className="text-xs text-slate-400 leading-relaxed font-medium relative z-10 pl-1">
            {log.message}
          </p>

          <div className="flex items-center gap-3 pt-2 relative z-10">
             <div className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
               log.actor === 'Human' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-[#8b5cf6]/10 text-[#8b5cf6] border border-[#8b5cf6]/20'
             }`}>
                {log.actor === 'Human' ? <User size={10} /> : <Cpu size={10} />}
                {log.actor} Action
             </div>
             <div className="h-px flex-1 bg-white/5" />
             <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Verified Log</span>
          </div>

          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-[0.03] transition-opacity">
            <History size={60} />
          </div>
        </div>
      ))}
    </div>
  );
};
