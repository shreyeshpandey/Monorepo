"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRunStore } from "@/lib/stores/run-store";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AlertTriangle, 
  TrendingUp, 
  ShieldCheck, 
  Plus, 
  ChevronRight,
  Zap,
  Sparkles,
  Activity
} from "lucide-react";

import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

import { RunLauncher } from "@/modules/dashboard/components/RunLauncher";
import { ExecutiveROIPanel } from "@/components/analytics/ExecutiveROIPanel";

/**
 * Enterprise Dashboard: Management by Exception HUD.
 */
function DashboardContent() {
  const router = useRouter();
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [roiMetrics, setRoiMetrics] = useState<any>(null);
  
  const searchParams = useSearchParams();
  const { results, isRunning, logs, activeRunId } = useRunStore();

  useEffect(() => {
    setMounted(true);
    fetch("/api/intelligence/roi")
      .then(res => res.json())
      .then(data => {
        if (data.success) setRoiMetrics(data.metrics);
      });

    if (searchParams.get("launch") === "true") {
      setIsLauncherOpen(true);
      router.replace("/dashboard", { scroll: false });
    }
  }, [searchParams, router]);

  const handleStartRun = () => {
    setIsLauncherOpen(true);
  };

  const stats = {
    total: results.length,
    passed: results.filter(r => r.status === 'passed').length,
    failed: results.filter(r => r.status === 'failed').length,
    recovered: results.filter(r => r.status === 'recovered' || r.healingSuccess).length,
    stability: results.length > 0 ? Math.round((results.filter(r => r.status === 'passed' || r.status === 'recovered').length / results.length) * 100) : 100
  };

  const graphData = results.length > 0 
    ? results.slice(-10).map((r, i) => ({
        name: `M-${i + 1}`,
        stability: r.status === 'passed' ? 100 : r.status === 'recovered' ? 85 : 30,
        drift: r.healingSuccess ? 15 : 0
      }))
    : [
        { name: 'Jan', stability: 98, drift: 2 },
        { name: 'Feb', stability: 92, drift: 8 },
        { name: 'Mar', stability: 95, drift: 5 },
        { name: 'Apr', stability: 88, drift: 12 },
        { name: 'May', stability: 94, drift: 6 },
        { name: 'Current', stability: 100, drift: 0 },
      ];

  if (!mounted) return null;

  return (
    <div className="space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <RunLauncher 
        isOpen={isLauncherOpen} 
        onClose={() => setIsLauncherOpen(false)} 
      />

      {/* 1. Primary Command Fold (ROI + Launch) */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#8b5cf6] mb-2">
            <Sparkles size={14} />
            <span className="text-[9px] font-black uppercase tracking-[0.3em]">Operational Intelligence</span>
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-white italic">
            System <span className="text-[#8b5cf6]">Pulse</span>
          </h1>
        </div>

        <div className="flex-1 flex flex-col md:flex-row items-center gap-6">
           <div className="flex-1 w-full">
              {roiMetrics && <ExecutiveROIPanel metrics={roiMetrics} />}
           </div>
           
           <div className="flex items-center gap-4 shrink-0">
              {isRunning && (
                <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Live Journey</span>
                </div>
              )}
              <button 
                onClick={handleStartRun}
                className="group relative flex items-center gap-3 px-6 py-4 rounded-2xl bg-[#8b5cf6] text-[10px] font-black uppercase tracking-widest text-white hover:bg-[#7c3aed] transition-all shadow-xl shadow-[#8b5cf6]/20 overflow-hidden active:scale-95"
              >
                <Plus size={16} />
                <span>Initialize</span>
              </button>
           </div>
        </div>
      </header>

      {/* 2. The Bento Fold (Graph + Insights) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
         {/* Stability Area (Left 2/3) */}
         <section className="xl:col-span-2 p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-6 backdrop-blur-3xl relative overflow-hidden">
            <div className="flex items-center justify-between relative z-10">
               <div className="space-y-1">
                 <h2 className="text-lg font-bold text-white tracking-tight italic">Architecture Stability</h2>
                 <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono">Telemetric Regression Delta</p>
               </div>
               <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-[#8b5cf6]" />
                     <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Stability</span>
                  </div>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-[#8b5cf6]/20" />
                     <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Drift</span>
                  </div>
               </div>
            </div>

            <div className="h-64 w-full relative z-10">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={graphData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                   <defs>
                     <linearGradient id="colorStability" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                       <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 9, fontWeight: 900 }} dy={10} />
                   <YAxis axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 9, fontWeight: 900 }} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                     itemStyle={{ color: '#8b5cf6' }}
                   />
                   <Area type="monotone" dataKey="stability" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorStability)" />
                 </AreaChart>
               </ResponsiveContainer>
            </div>
         </section>

         {/* Neural Insight Card (Right 1/3) */}
         <section className="flex flex-col gap-6">
            <div className="flex-1 p-8 rounded-[2.5rem] bg-[#8b5cf6] text-white space-y-6 shadow-2xl shadow-[#8b5cf6]/20 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                  <Sparkles size={80} />
               </div>
               <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center relative z-10">
                  <Activity size={18} />
               </div>
               <div className="space-y-1 relative z-10">
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Neural Engine</p>
                  <h3 className="text-lg font-bold italic leading-tight">Observatory Insight</h3>
               </div>
               <p className="text-[11px] font-semibold leading-relaxed opacity-90 relative z-10">
                  {stats.failed > 0 
                    ? `Detected ${stats.failed} clusters. AI is currently mitigating impact with ${stats.recovered} recoveries.` 
                    : "System nominal. Patterns indicate high stability drift recovery."}
               </p>
               <button onClick={() => router.push('/nexus')} className="w-full py-3 rounded-xl bg-white text-[#8b5cf6] text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl">
                 Nexus HUD
               </button>
            </div>
         </section>
      </div>

      <AnimatePresence mode="wait">
        {results.length > 0 ? (
          <motion.div 
            key="active-hub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-6"
          >
             {/* Live Telemetry Panel */}
             <section className="lg:col-span-4 p-8 rounded-[3rem] bg-white/[0.02] border border-white/5 space-y-6 relative overflow-hidden backdrop-blur-3xl">
                <div className="flex items-center justify-between relative z-10">
                   <div className="space-y-1">
                      <h2 className="text-lg font-bold text-white tracking-tight italic uppercase tracking-wider text-xs">Active Telemetry</h2>
                   </div>
                   <div className="flex gap-3">
                      <button 
                        onClick={() => router.push(activeRunId ? `/chronicles/${activeRunId}` : '/chronicles')}
                        className="px-4 py-1.5 rounded-xl bg-white/5 text-white text-[9px] font-black uppercase tracking-widest hover:bg-[#8b5cf6] transition-all border border-white/10"
                      >
                         Unit Deep-Dive ❯
                      </button>
                   </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                   {[
                     { label: 'Passed', value: stats.passed, color: 'text-emerald-400', sub: 'Deterministic', icon: <ShieldCheck size={14} /> },
                     { label: 'Failed', value: stats.failed, color: 'text-rose-400', sub: 'Regression', icon: <AlertTriangle size={14} /> },
                     { label: 'Healed', value: stats.recovered, color: 'text-fuchsia-400', sub: 'Recovered', icon: <Zap size={14} /> },
                   ].map((stat) => (
                     <div key={stat.label} className="p-5 rounded-2xl bg-white/[0.01] border border-white/5 group hover:bg-white/[0.03] transition-all relative overflow-hidden">
                        <div className={`absolute top-0 right-0 p-4 opacity-[0.03] ${stat.color} group-hover:opacity-10 transition-opacity`}>
                           {stat.icon}
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                           <div className={`${stat.color} opacity-40 group-hover:opacity-100 transition-opacity`}>
                              {stat.icon}
                           </div>
                           <span className="text-[8px] font-black uppercase tracking-widest opacity-40">{stat.sub}</span>
                        </div>
                        <div className="flex items-end justify-between relative z-10">
                           <p className={`text-3xl font-black tracking-tighter ${stat.color}`}>{stat.value}</p>
                           <p className="text-[9px] uppercase font-black tracking-widest opacity-40 mb-1">{stat.label}</p>
                        </div>
                     </div>
                   ))}
                </div>

                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2 theme-scrollbar">
                    {logs.flatMap(g => g.logs).slice(-8).reverse().map((log, i) => (
                       <motion.div 
                         key={i}
                         initial={{ opacity: 0, x: -10 }}
                         animate={{ opacity: 1, x: 0 }}
                         className={`p-3 rounded-xl text-[10px] font-mono border ${
                           log.type === 'error' ? 'bg-rose-500/10 border-rose-500/20 text-rose-300' :
                           log.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' :
                           'bg-white/[0.02] border-white/5 text-slate-400'
                         }`}
                       >
                          <span className="opacity-30 mr-3">❯</span>{log.message}
                       </motion.div>
                    ))}
                </div>
             </section>
          </motion.div>
        ) : (
          <motion.div 
            key="management-by-exception"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Critical Cluster */}
            <section className="p-8 rounded-[2.5rem] bg-rose-500/5 border border-rose-500/10 hover:border-rose-500/30 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-rose-500 group-hover:opacity-10 transition-opacity">
                  <AlertTriangle size={80} />
               </div>
               <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20 critical-pulse">
                        <AlertTriangle size={20} />
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-widest text-rose-400">Critical Failures</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-4xl font-black text-white italic tracking-tighter uppercase">Nominal</p>
                    <p className="text-[9px] font-bold text-rose-500/60 uppercase tracking-[0.3em]">System Healthy</p>
                  </div>
                  <button onClick={() => router.push('/chronicles?filter=failed')} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-rose-400 hover:text-white transition-colors group/btn">
                     Investigate Clusters <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
               </div>
            </section>

            {/* Flaky Trends */}
            <section className="p-8 rounded-[2.5rem] bg-amber-500/5 border border-amber-500/10 hover:border-amber-500/30 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-amber-500 group-hover:opacity-10 transition-opacity">
                  <TrendingUp size={80} />
               </div>
               <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
                        <TrendingUp size={20} />
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Stability Drift</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-4xl font-black text-white italic tracking-tighter uppercase">Static</p>
                    <p className="text-[9px] font-bold text-amber-500/60 uppercase tracking-[0.3em]">Baseline Secure</p>
                  </div>
                  <button onClick={() => router.push('/cortex')} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-500 hover:text-white transition-colors group/btn">
                     Analyze Root Trends <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
               </div>
            </section>

            {/* Healing Success */}
            <section className="p-8 rounded-[2.5rem] bg-emerald-500/5 border border-emerald-500/10 hover:border-emerald-500/30 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-emerald-500 group-hover:opacity-10 transition-opacity">
                  <ShieldCheck size={80} />
               </div>
               <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                        <ShieldCheck size={20} />
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Healing Pulse</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-4xl font-black text-white italic tracking-tighter uppercase">Ready</p>
                    <p className="text-[9px] font-bold text-emerald-500/60 uppercase tracking-[0.3em]">AI Engine Online</p>
                  </div>
                  <button onClick={() => router.push('/chronicles?filter=recovered')} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-400 hover:text-white transition-colors group/btn">
                     View Recovery Log <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
               </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center"><Activity className="animate-spin text-[#8b5cf6]" /></div>}>
       <DashboardContent />
    </Suspense>
  );
}
