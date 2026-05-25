import React from 'react';
import { 
  Clock, 
  DollarSign, 
  Zap, 
  TrendingUp,
  Sparkles
} from 'lucide-react';

interface ROIMetrics {
  humanHoursSaved: string;
  financialSavings: string;
  stabilityMomentum: string;
  efficiencyGain: string;
  totalRecoveries: number;
}

interface ExecutiveROIPanelProps {
  metrics: ROIMetrics;
}

export const ExecutiveROIPanel: React.FC<ExecutiveROIPanelProps> = ({ metrics }) => {
  return (
    <div className="flex flex-wrap items-center gap-4">
       {/* 1. Human Hours Saved */}
       <div className="flex-1 min-w-[200px] p-5 rounded-[1.5rem] bg-white/[0.02] border border-white/5 flex items-center gap-4 group hover:bg-[#8b5cf6]/[0.05] transition-all">
          <div className="w-10 h-10 rounded-xl bg-[#8b5cf6]/10 flex items-center justify-center text-[#8b5cf6]">
             <Clock size={16} />
          </div>
          <div>
             <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Hours Saved</p>
             <div className="flex items-center gap-2">
                <span className="text-xl font-black text-white italic">{metrics.humanHoursSaved}h</span>
                <span className="text-[8px] font-black text-emerald-400 uppercase tracking-tighter">+{metrics.efficiencyGain}</span>
             </div>
          </div>
       </div>

       {/* 2. Financial ROI */}
       <div className="flex-1 min-w-[200px] p-5 rounded-[1.5rem] bg-white/[0.02] border border-white/5 flex items-center gap-4 group hover:bg-emerald-500/[0.05] transition-all">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
             <DollarSign size={16} />
          </div>
          <div>
             <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Savings</p>
             <span className="text-xl font-black text-white italic">${metrics.financialSavings}</span>
          </div>
       </div>

       {/* 3. Stability Momentum */}
       <div className="flex-1 min-w-[200px] p-5 rounded-[1.5rem] bg-white/[0.02] border border-white/5 flex items-center gap-4 group hover:bg-fuchsia-500/[0.05] transition-all">
          <div className="w-10 h-10 rounded-xl bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-400">
             <Zap size={16} />
          </div>
          <div>
             <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Momentum</p>
             <div className="flex items-center gap-2">
                <span className="text-xl font-black text-white italic">{metrics.stabilityMomentum}%</span>
                <Sparkles size={12} className="text-fuchsia-500" />
             </div>
          </div>
       </div>
    </div>
  );
};
