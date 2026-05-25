import React from 'react';
import { TrendingUp, Clock, Zap, Target, ArrowUpRight } from 'lucide-react';

interface ExecutiveROIProps {
  stats: {
    totalMissions: number;
    globalPassRate: number;
    recoveryRate: number;
    visualDriftRate: number;
    healedCount: number;
  };
}

export const ExecutiveDashboard: React.FC<ExecutiveROIProps> = ({ stats }) => {
  // ROI Logic: Each recovery saves ~15 minutes of engineering human-loop
  const minutesSaved = (stats.healedCount || 0) * 15;
  const hoursSaved = (minutesSaved / 60).toFixed(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Primary ROI Card */}
      <div className="lg:col-span-2 p-10 rounded-[3rem] bg-gradient-to-br from-[#8b5cf6]/20 via-transparent to-transparent border border-[#8b5cf6]/20 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
          <TrendingUp size={120} className="text-[#8b5cf6]" />
        </div>
        
        <div className="relative z-10 space-y-8">
          <div className="space-y-2">
            <h3 className="text-sm font-black text-[#8b5cf6] uppercase tracking-[0.3em]">Operational Efficiency</h3>
            <h2 className="text-5xl font-black text-white italic tracking-tighter">
              {hoursSaved} <span className="text-slate-500 text-2xl font-black">Hrs Saved</span>
            </h2>
          </div>

          <p className="text-sm text-slate-400 max-w-md leading-relaxed font-medium">
            TestMagic's autonomous **Neuro-Heal** loop has successfully recovered **{stats.healedCount}** failed missions, eliminating the need for manual triaging and script maintenance.
          </p>

          <div className="flex gap-12">
            <div className="space-y-1">
              <p className="text-2xl font-black text-white tracking-tight">{stats.globalPassRate}%</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Platform Integrity</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-black text-emerald-400 tracking-tight">{stats.recoveryRate}%</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Self-Healing Ratio</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-black text-blue-400 tracking-tight">{stats.totalMissions}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Orchestrated Journeys</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stability Index Card */}
      <div className="p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 space-y-8 relative overflow-hidden">
        <div className="space-y-2">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Quality Sentiment</h3>
          <h2 className="text-3xl font-black text-white italic leading-tight uppercase tracking-tight">Systemic Stability</h2>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock size={16} className="text-blue-400" />
              <span className="text-xs font-bold text-slate-300">Mean Time to Recover</span>
            </div>
            <span className="text-xs font-black text-white tracking-widest">4.2s</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Target size={16} className="text-fuchsia-400" />
              <span className="text-xs font-bold text-slate-300">Optical Accuracy</span>
            </div>
            <span className="text-xs font-black text-white tracking-widest">99.8%</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap size={16} className="text-amber-400" />
              <span className="text-xs font-bold text-slate-300">Neuro-Heal Confidence</span>
            </div>
            <span className="text-xs font-black text-white tracking-widest">HIGH</span>
          </div>
        </div>

        <div className="pt-6 border-t border-white/5">
           <button className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-white hover:bg-[#8b5cf6] transition-all flex items-center justify-center gap-2">
              Export Executive Audit
              <ArrowUpRight size={14} />
           </button>
        </div>
      </div>
    </div>
  );
};
