import React from 'react';
import { Brain, Cpu, TrendingDown, DollarSign, Zap, Sparkles } from 'lucide-react';

interface IntelligenceAuditorProps {
  stats: {
    totalTokensUsed: number;
    totalTokensSaved: number;
    efficiencyRatio: number;
  };
}

export const IntelligenceAuditor: React.FC<IntelligenceAuditorProps> = ({ stats }) => {
  // Rough estimate: $1.00 per 1M tokens (Gemini 1.5 Flash approx)
  const estimatedCost = (stats.totalTokensUsed / 1000000).toFixed(4);
  const estimatedSavings = (stats.totalTokensSaved / 1000000).toFixed(4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Infrastructure Core */}
      <div className="p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 space-y-10 relative overflow-hidden group">
        <div className="flex items-center justify-between relative z-10">
          <div className="space-y-1">
            <h3 className="text-sm font-black text-amber-500 uppercase tracking-[0.2em]">Cognitive Payload</h3>
            <h2 className="text-4xl font-black text-white italic tracking-tighter">
              {stats.totalTokensUsed.toLocaleString('en-US')} <span className="text-slate-600 text-xl uppercase">Tokens</span>
            </h2>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
            <Cpu size={24} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 relative z-10">
           <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Operational Cost</p>
              <p className="text-2xl font-black text-white flex items-center gap-1">
                 <DollarSign size={18} className="text-amber-500" />
                 {estimatedCost}
              </p>
           </div>
           <div className="space-y-2 text-right">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Synthesis Latency</p>
              <p className="text-2xl font-black text-white italic tracking-tight">1.8s AVG</p>
           </div>
        </div>

        {/* Efficiency Chart Placeholder / Graphic */}
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
           <div className="h-full w-[65%] bg-amber-500/40 rounded-full" />
        </div>

        <div className="absolute -bottom-10 -right-10 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
           <Brain size={180} />
        </div>
      </div>

      {/* Memory ROI */}
      <div className="p-10 rounded-[3rem] bg-gradient-to-br from-fuchsia-500/5 to-transparent border border-fuchsia-500/10 space-y-10 relative overflow-hidden group">
        <div className="flex items-center justify-between relative z-10">
          <div className="space-y-1">
            <h3 className="text-sm font-black text-fuchsia-400 uppercase tracking-[0.2em]">Wisdom Ingestion ROI</h3>
            <h2 className="text-4xl font-black text-white italic tracking-tighter">
              {stats.totalTokensSaved.toLocaleString('en-US')} <span className="text-slate-600 text-xl uppercase">Saved</span>
            </h2>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-400 border border-fuchsia-500/20">
            <Sparkles size={24} />
          </div>
        </div>

        <div className="space-y-4 relative z-10">
           <div className="flex items-center justify-between text-xs font-bold text-slate-400">
              <span>Local Recall (Memory)</span>
              <span className="text-fuchsia-400">92% Contribution</span>
           </div>
           <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full w-[92%] bg-fuchsia-500/40 rounded-full" />
           </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex items-center justify-between relative z-10">
           <div className="flex items-center gap-2">
              <TrendingDown size={14} className="text-emerald-400" />
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Inference Decoupling Success</span>
           </div>
           <div className="text-right">
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Theoretical Savings</p>
              <p className="text-xs font-black text-white">${estimatedSavings}</p>
           </div>
        </div>

        <div className="absolute -top-10 -right-10 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
           <Zap size={180} />
        </div>
      </div>
    </div>
  );
};
