"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Activity, ShieldAlert, Zap, GitCommit } from "lucide-react";
import { DriftDelta } from "@/services/recon-service";

export default function ComparePage({ searchParams }: { searchParams: Promise<{ a: string; b: string }> }) {
  const router = useRouter();
  const { a: runIdA, b: runIdB } = use(searchParams);
  const [deltas, setDeltas] = useState<DriftDelta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!runIdA || !runIdB) return;
    
    fetch(`/api/recon/compare?a=${runIdA}&b=${runIdB}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setDeltas(data.deltas);
        } else {
          setError(data.error);
        }
        setIsLoading(false);
      })
      .catch(err => {
        setError("Reconciliation Engine Fault");
        setIsLoading(false);
      });
  }, [runIdA, runIdB]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <header className="px-2">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft size={14} /> Back to Chronicles
        </button>
        <h2 className="text-4xl font-black tracking-tight text-white">Drift <span className="text-[#8b5cf6] italic">Analysis</span></h2>
        <p className="text-sm font-medium text-slate-500 mt-2">
          Reconciliation report comparing Horizon A ({runIdA}) against Horizon B ({runIdB}).
        </p>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-40 opacity-40">
          <div className="h-10 w-10 border-4 border-[#8b5cf6]/20 border-t-[#8b5cf6] rounded-full animate-spin mb-4" />
          <p className="text-xs uppercase font-black tracking-[0.3em]">Synchronizing Horizons...</p>
        </div>
      ) : error ? (
        <div className="p-8 rounded-[2rem] bg-rose-500/10 border border-rose-500/20 text-center">
          <ShieldAlert className="mx-auto text-rose-500 mb-4" size={32} />
          <h3 className="text-xl font-bold text-rose-400">Analysis Failed</h3>
          <p className="text-sm text-slate-400 mt-2">{error}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {deltas.length === 0 ? (
            <div className="p-12 text-center rounded-[2rem] border border-white/5 bg-[#0a0c14]/50">
              <p className="text-slate-400 font-medium">No overlapping tests found between these two runs.</p>
            </div>
          ) : (
            deltas.map((delta, i) => {
              const isRegression = delta.behavior === 'regression';
              const isImprovement = delta.behavior === 'improvement';
              const isFlaky = delta.behavior === 'flaky';
              const isStable = delta.behavior === 'stable';

              return (
                <motion.div 
                  key={delta.testName}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`p-6 rounded-[2rem] border backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                    isRegression ? 'bg-rose-500/5 border-rose-500/20' :
                    isImprovement ? 'bg-emerald-500/5 border-emerald-500/20' :
                    isFlaky ? 'bg-amber-500/5 border-amber-500/20' :
                    'bg-[#0a0c14]/50 border-white/5'
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {isRegression && <ShieldAlert size={16} className="text-rose-400" />}
                      {isImprovement && <Activity size={16} className="text-emerald-400" />}
                      {isFlaky && <Zap size={16} className="text-amber-400" />}
                      {isStable && <GitCommit size={16} className="text-slate-600" />}
                      
                      <h3 className="text-lg font-bold text-white">{delta.testName}</h3>
                    </div>
                    <p className="text-sm font-medium text-slate-400">{delta.deltaMessage}</p>
                  </div>

                  <div className="flex items-center gap-4 bg-black/40 px-6 py-3 rounded-2xl border border-white/5 self-start md:self-auto">
                    <div className="text-center">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Run A</p>
                      <span className={`text-xs font-bold uppercase ${delta.previousStatus === 'passed' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {delta.previousStatus}
                      </span>
                    </div>
                    <div className="w-8 h-px bg-white/10 relative">
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-white/20 bg-black" />
                    </div>
                    <div className="text-center">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Run B</p>
                      <span className={`text-xs font-bold uppercase ${delta.currentStatus === 'passed' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {delta.currentStatus}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
