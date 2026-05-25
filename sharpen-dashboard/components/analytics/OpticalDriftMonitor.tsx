import React, { useState } from 'react';
import { Eye, ShieldAlert, Sparkles, RefreshCw, CheckCircle2, X } from 'lucide-react';

interface OpticalDriftProps {
  drifts: any[];
  onPromote?: (unitId: string, actualUrl: string) => void;
}

export const OpticalDriftMonitor: React.FC<OpticalDriftProps> = ({ drifts, onPromote }) => {
  const [promotingId, setPromotingId] = useState<string | null>(null);

  if (!drifts || drifts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white/[0.01] border border-dashed border-white/5 rounded-[2rem] space-y-4">
        <div className="w-12 h-12 rounded-full bg-white/[0.03] flex items-center justify-center">
          <Eye className="text-slate-700" size={20} />
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Zero Optical Drift Detected</span>
      </div>
    );
  }

  const handleAction = async (unitId: string, name: string, action: 'CERTIFY' | 'REJECT') => {
    setPromotingId(unitId);
    try {
      const res = await fetch('/api/recon/certify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testName: name, action })
      });
      if (res.ok) {
        // Real-world: update local state. Demo: refresh
        window.location.reload(); 
      }
    } finally {
      setPromotingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {drifts.map((drift, idx) => (
        <div 
          key={`${drift.runId}-${drift.id}`} 
          className="group relative overflow-hidden bg-white/[0.02] border border-white/5 rounded-[2rem] transition-all hover:bg-white/[0.04]"
        >
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="text-rose-400" size={14} />
                  <span className="text-xs font-black text-white uppercase tracking-tighter">{drift.name}</span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium leading-relaxed max-w-md">
                  {drift.visualReasoning || "Sub-pixel inconsistencies detected in primary layout cluster."}
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleAction(drift.id, drift.name, 'REJECT')}
                  disabled={promotingId === drift.id}
                  className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-xl flex items-center gap-2 transition-all border border-rose-500/20"
                >
                  <X size={12} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Reject Bug</span>
                </button>
                <button 
                  onClick={() => handleAction(drift.id, drift.name, 'CERTIFY')}
                  disabled={promotingId === drift.id}
                  className="px-4 py-2 bg-[#8b5cf6]/10 hover:bg-[#8b5cf6]/20 text-white border border-[#8b5cf6]/30 rounded-xl flex items-center gap-2 transition-all group/btn"
                >
                  {promotingId === drift.id ? (
                    <RefreshCw className="text-[#8b5cf6] animate-spin" size={12} />
                  ) : (
                    <CheckCircle2 className="text-[#8b5cf6] group-hover/btn:scale-110 transition-transform" size={12} />
                  )}
                  <span className="text-[10px] font-black uppercase tracking-widest">Certify Baseline</span>
                </button>
              </div>
            </div>

            {/* Visual Comparison Grid */}
            <div className="grid grid-cols-2 gap-4 h-48">
              {/* Baseline */}
              <div className="relative rounded-2xl border border-white/5 overflow-hidden bg-black/40 group/img">
                <div className="absolute top-3 left-3 z-10 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-md border border-white/10">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Golden Baseline</span>
                </div>
                {drift.visualBaselineUrl ? (
                  <img src={drift.visualBaselineUrl} className="w-full h-full object-cover opacity-60 group-hover/img:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-700 italic text-[10px]">No baseline established</div>
                )}
              </div>

              {/* Actual */}
              <div className="relative rounded-2xl border border-rose-500/20 overflow-hidden bg-black/40 group/img">
                <div className="absolute top-3 left-3 z-10 px-2 py-0.5 bg-rose-500/80 backdrop-blur-md rounded-md text-white shadow-lg shadow-rose-500/20">
                  <span className="text-[8px] font-black uppercase tracking-widest">Live Drift</span>
                </div>
                <img src={drift.visualActualUrl} className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500" />
              </div>
            </div>
          </div>

          {/* Footer Telemetry */}
          <div className="px-6 py-3 bg-white/[0.01] border-t border-white/5 flex items-center justify-between">
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Drift Detected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6]" />
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">1280 x 720 Viewport</span>
              </div>
            </div>
            <span className="text-[8px] font-medium text-slate-600 font-mono">ID: {drift.runId}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
