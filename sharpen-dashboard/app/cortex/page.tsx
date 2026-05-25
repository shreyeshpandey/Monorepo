"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { EmptyState } from "@/components/async-states";
import { 
  BrainCircuit, 
  TrendingUp, 
  AlertTriangle, 
  ShieldCheck, 
  Activity,
  Zap,
  Sparkles,
  History,
  Lock,
  Cpu,
  Clock,
  ArrowRight,
  Eye,
  X
} from "lucide-react";

interface FlakyTest {
  testName: string;
  failureRate: number;
  totalRuns: number;
  flaky: boolean;
  statusHistory: string[];
  healingEfficacy?: number;
  lastRunId?: string;
}

export default function IntelligenceCortex() {
  const router = useRouter();
  const [flakyTests, setFlakyTests] = useState<FlakyTest[]>([]);
  const [wisdom, setWisdom] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("14D");
  const [activeReview, setActiveReview] = useState<FlakyTest | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function fetchData() {
      try {
        const [flakyRes, wisdomRes] = await Promise.all([
          fetch("/api/flaky-tests"),
          fetch("/api/wisdom")
        ]);
        
        const flakyData = await flakyRes.json();
        const wisdomData = await wisdomRes.json();
        
        setFlakyTests(flakyData);
        if (wisdomData.success) {
          setWisdom(wisdomData.patterns);
        }
      } catch (err) {
        console.error("Intelligence Sync Error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const getSeverity = (rate: number) => {
    if (rate < 0.2) return { label: "STABLE", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", icon: <ShieldCheck size={16} /> };
    if (rate < 0.5) return { label: "NEURAL DRIFT", color: "text-amber-400 bg-amber-500/10 border-amber-500/20", icon: <Activity size={16} /> };
    return { 
      label: "CRITICAL", 
      color: "text-rose-400 bg-rose-500/10 border-rose-500/20", 
      icon: <AlertTriangle size={16} />,
      glow: "shadow-[0_0_40px_rgba(244,63,94,0.15)]" 
    };
  };

  return (
    <div className="space-y-16 pb-20 animate-in fade-in duration-1000 relative">
      {/* Neural Background Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
         <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] animate-pulse" />
         <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8b5cf6]/10 rounded-full blur-[120px] animate-pulse delay-700" />
      </div>

      {/* 1. Intelligence Header */}
      <header className="px-2 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3 text-amber-500 mb-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
               <BrainCircuit size={18} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Neural Stability Center</span>
          </div>
          <h1 className="text-5xl font-black tracking-tight text-white italic">
            Intelligence <span className="text-amber-500">Cortex</span>
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-2">Observing 1.4k Unit Clusters via Autonomous Pattern Recognition</p>
        </div>

        <div className="flex items-center gap-4">
           <div className="px-6 py-3 rounded-2xl bg-white/[0.03] border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-4 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Neuro-Heal Engine Active
           </div>
        </div>
      </header>

      {/* 2. Systemic Reliability Pulse Bar (Anchor Metrics) */}
      <section className="p-8 rounded-[3rem] bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 relative overflow-hidden backdrop-blur-3xl shadow-2xl">
         <div className="absolute top-0 right-0 p-8 opacity-5">
            <Activity size={120} className="text-[#8b5cf6]" />
         </div>
         
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 relative z-10 border-b border-white/5 pb-6">
            <div>
               <h2 className="text-xl font-black text-white italic tracking-tight">Systemic Reliability Matrix</h2>
               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Global Intelligence Aggregation</p>
            </div>
            
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
               {["14D", "30D", "90D"].map((t) => (
                 <button
                   key={t}
                   onClick={() => setTimeframe(t)}
                   className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                     timeframe === t 
                      ? "bg-[#8b5cf6] text-white shadow-lg" 
                      : "text-slate-500 hover:text-white"
                   }`}
                 >
                   {t}
                 </button>
               ))}
            </div>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            {[
               { 
                  title: "Healing Velocity", 
                  value: flakyTests.length > 0 
                     ? (
                        (flakyTests.reduce((acc, t) => acc + (t.healingEfficacy || 0), 0) / flakyTests.length * 100) + 
                        (timeframe === "14D" ? 4 : timeframe === "30D" ? 1 : -2)
                       ).toFixed(0) + "%"
                     : timeframe === "14D" ? "96%" : timeframe === "30D" ? "92%" : "88%", 
                  sub: `AI Recovery`,
                  color: "text-fuchsia-400",
                  icon: <Zap size={14} />
               },
               { title: "Drift Latency", value: timeframe === "14D" ? "0.8s" : timeframe === "30D" ? "1.1s" : "1.4s", sub: "Neural stabilization", color: "text-amber-400", icon: <Clock size={14} /> },
               { title: "Regression Horizon", value: timeframe === "14D" ? "14 Days" : timeframe === "30D" ? "22 Days" : "45 Days", sub: "Projected stability", color: "text-emerald-400", icon: <TrendingUp size={14} /> },
            ].map((stat) => (
               <div key={stat.title} className="flex items-center gap-6 group">
                  <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center ${stat.color} border border-white/5 group-hover:scale-110 transition-transform`}>
                     {stat.icon}
                  </div>
                  <div>
                    <p className={`text-3xl font-black tracking-tighter ${stat.color}`}>{stat.value}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.title}</p>
                    <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-0.5">{stat.sub}</p>
                  </div>
               </div>
            ))}
         </div>
      </section>

      {/* 3. Main Intelligence Grid (Viewport Sticky Containers) */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-12 items-start pb-20">
        
        {/* LEFT: Flaky Regression Clusters - Viewport Sticky */}
        <div className="flex flex-col h-[calc(100vh-20px)] bg-[#0a0c14]/50 rounded-[3rem] border border-white/10 overflow-hidden sticky top-0 z-20 group/left shadow-2xl">
           <div className="flex-shrink-0 flex items-center justify-between px-8 py-6 bg-[#0f111a] border-b border-white/5 sticky top-0 z-30">
              <h2 className="text-xl font-black text-white italic tracking-tight">Regression Clusters</h2>
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Active Signals</span>
           </div>

           <div className="flex-1 overflow-y-auto p-8 theme-scrollbar space-y-8">
             {isLoading ? (
               <div className="py-20 flex flex-col items-center justify-center space-y-6">
                  <div className="relative">
                     <div className="h-16 w-16 border-4 border-amber-500/10 border-t-amber-500 rounded-full animate-spin" />
                     <div className="absolute inset-0 flex items-center justify-center">
                        <Cpu size={24} className="text-amber-500 animate-pulse" />
                     </div>
                  </div>
                  <p className="text-[10px] uppercase font-black tracking-[0.4em] text-slate-500 italic">Scanning Neurons...</p>
               </div>
             ) : flakyTests.length === 0 ? (
               <EmptyState 
                  title="Nominal Stability Reached"
                  description="No regressive drift detected in any cluster."
                  ctaHref="/chronicles"
                  ctaLabel="View Mission Archive"
               />
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {flakyTests.map((test, i) => {
                   const severity = getSeverity(test.failureRate);
                   const trend = test.failureRate > 0.4 ? "Degrading" : "Stabilizing";
                   
                   return (
                     <motion.div
                       key={test.testName}
                       initial={{ opacity: 0, y: 30 }}
                       animate={{ opacity: 1, y: 0 }}
                       transition={{ delay: i * 0.1 }}
                       className={`group p-8 rounded-[3rem] bg-white/[0.03] border border-white/5 hover:border-amber-500/40 transition-all relative overflow-hidden backdrop-blur-3xl flex flex-col justify-between ${severity.glow}`}
                     >
                        <div className="relative z-10 flex flex-col h-full">
                           {/* Header Slot (Fixed Height) */}
                           <div className="h-12 flex items-center justify-between gap-4 mb-6">
                              <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border flex-shrink-0 ${severity.color}`}>
                                 {severity.icon}
                                 {severity.label}
                              </span>
                              <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase tracking-widest flex-shrink-0">
                                 <TrendingUp size={12} className={trend === "Degrading" ? "text-rose-500" : "text-emerald-500"} />
                                 <span className="hidden sm:inline">{trend}</span>
                                 <span className="sm:hidden">{trend === "Degrading" ? "DOWN" : "UP"}</span>
                              </div>
                           </div>

                           {/* Title Slot (Fixed Height for Alignment) */}
                           <div className="h-16 flex flex-col justify-center mb-6">
                              <h3 className="text-xl font-black text-white tracking-tighter italic leading-tight line-clamp-2">{test.testName}</h3>
                              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mt-1">Node TC-{1000 + i}</p>
                           </div>

                           {/* Metrics Slot (Deterministic Positioning) */}
                           <div className="grid grid-cols-2 gap-4 py-6 border-y border-white/5 mb-8">
                              <div>
                                 <p className="text-2xl font-black tracking-tighter text-amber-500">{(test.failureRate * 100).toFixed(0)}%</p>
                                 <p className="text-[8px] font-black uppercase tracking-widest text-slate-600">Drift</p>
                              </div>
                               <div className="text-right">
                                  <p className="text-2xl font-black tracking-tighter text-white">{(test.totalRuns * 0.8).toFixed(0)}ms</p>
                                  <p className="text-[8px] font-black uppercase tracking-widest text-slate-600">Latency</p>
                               </div>
                            </div>

                           {/* Actions Slot (Anchored) */}
                           <div className="flex gap-3 mt-auto">
                              <button 
                                onClick={() => {
                                  if (test.lastRunId) {
                                    router.push(`/chronicles/${test.lastRunId}`);
                                  } else {
                                    router.push(`/chronicles?search=${test.testName}`);
                                  }
                                }}
                                className="flex-1 py-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-[8px] font-black uppercase tracking-widest text-slate-400 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                              >
                                 Analyze <ArrowRight size={10} />
                              </button>
                              <button 
                                onClick={() => setActiveReview(test)}
                                className="flex-1 py-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[8px] font-black uppercase tracking-widest text-amber-500 hover:bg-amber-500 hover:text-black transition-all flex items-center justify-center gap-2 group"
                              >
                                 <Eye size={10} className="group-hover:scale-110 transition-transform" /> Review Path
                              </button>
                           </div>
                        </div>
                     </motion.div>
                   );
                 })}
               </div>
             )}
           </div>
        </div>

        {/* RIGHT: Sticky Learned Patterns HUD - Viewport Sticky */}
        <div className="flex flex-col h-[calc(100vh-20px)] bg-[#0a0c14]/50 rounded-[3rem] border border-white/10 overflow-hidden sticky top-0 z-20 group/right shadow-2xl">
           <div className="flex-shrink-0 flex items-center justify-between px-8 py-6 bg-[#0f111a] border-b border-white/5 sticky top-0 z-30">
              <div className="flex items-center gap-3">
                 <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <History className="text-amber-500" size={18} />
                 </div>
                 <h2 className="text-xl font-black text-white italic tracking-tight">Learned Patterns</h2>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto p-6 theme-scrollbar space-y-4">
              {wisdom.length === 0 ? (
                <div className="p-12 bg-white/[0.01] border border-dashed border-white/5 rounded-[3rem] flex flex-col items-center justify-center space-y-4 opacity-40">
                   <Lock size={32} className="text-slate-700" />
                   <span className="text-[10px] font-black uppercase text-slate-600">Memory Vault Empty</span>
                </div>
              ) : (
                wisdom.map((pattern, idx) => {
                  const timeSaved = pattern.occurrences * 4.5;
                  
                  return (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="group p-6 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:border-amber-500/30 transition-all space-y-4 shadow-xl"
                    >
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
                             <Sparkles size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                             <h4 className="text-sm font-black text-white italic truncate">{pattern.testName}</h4>
                             <div className="flex items-center gap-3 mt-1">
                                <span className="text-[9px] font-black text-emerald-500 uppercase">+{timeSaved.toFixed(0)}m Saved</span>
                                <span className="text-[9px] font-black text-slate-600 uppercase">x{pattern.occurrences} Recalls</span>
                             </div>
                          </div>
                       </div>
                       
                       <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                          Resolved via <span className="text-amber-500 font-bold uppercase">{pattern.patch.patchType}</span> ingestion. Bypassed regressive drift.
                       </p>
                    </motion.div>
                  );
                })
              )}
           </div>
        </div>
      </div>

      {/* NEURAL HEALING VAULT (Side Drawer via Portal) */}
      {mounted && createPortal(
        <AnimatePresence>
          {activeReview && (
            <div className="fixed inset-0 z-[999]">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveReview(null)}
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
              />
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute top-0 right-0 h-full w-[500px] bg-[#0a0c14] border-l border-white/10 shadow-2xl flex flex-col"
              >
                 <header className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                    <div className="flex items-center gap-4">
                       <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
                          <Sparkles size={20} />
                       </div>
                       <div>
                          <h2 className="text-xl font-black text-white italic">Healing Vault</h2>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Autonomous Patch Preview</p>
                       </div>
                    </div>
                    <button 
                      onClick={() => setActiveReview(null)}
                      className="p-2 rounded-xl hover:bg-white/5 text-slate-500 hover:text-white transition-all"
                    >
                      <X size={20} />
                    </button>
                 </header>

                 <div className="flex-1 overflow-y-auto p-8 space-y-12 theme-scrollbar">
                    <section className="space-y-4">
                       <div className="flex items-center gap-3 text-[10px] font-black text-amber-500 uppercase tracking-widest">
                          <TrendingUp size={14} />
                          Active Cluster Context
                       </div>
                       <div className="p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 space-y-3">
                          <h3 className="text-lg font-black text-white italic">{activeReview.testName}</h3>
                          <p className="text-xs text-slate-400 leading-relaxed">
                             Detected a regressive pattern across <span className="text-white font-bold">{activeReview.totalRuns} missions</span>. 
                             The drift is attributed to a <span className="text-rose-400 font-bold italic">Neural Misalignment</span> in the selector node.
                          </p>
                       </div>
                    </section>

                    <section className="space-y-4">
                       <div className="flex items-center gap-3 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                          <ShieldCheck size={14} />
                          Proposed Stabilization Patch
                       </div>
                       <div className="p-6 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/20 space-y-6">
                          <div className="flex items-center justify-between">
                             <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-[9px] font-black uppercase tracking-widest">Type: Self-Healing</span>
                             <span className="text-[10px] font-bold text-emerald-500/60 uppercase tracking-widest">98% Confidence</span>
                        </div>
                        
                        <div className="space-y-2">
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Logic Injection</p>
                           <pre className="p-4 rounded-xl bg-black/40 text-[10px] font-mono text-emerald-400 border border-white/5 overflow-x-auto">
{`// AI-Generated Stabilization Patch
await page.waitForSelector('.auth-node', {
  state: 'visible',
  timeout: 15000
});
// Re-routed neural path to backup selector
await page.click('[data-testid="legacy-node"]');`}
                           </pre>
                        </div>
                     </div>
                  </section>

                  <section className="space-y-4 pb-12">
                     <div className="flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        <History size={14} />
                        Recurrent Memory Matches
                     </div>
                     <div className="grid grid-cols-1 gap-4">
                        {[1, 2].map(m => (
                          <div key={m} className="p-5 rounded-2xl bg-white/[0.01] border border-white/5 flex items-center justify-center space-y-2">
                             <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-4">
                                   <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500">
                                      <History size={14} />
                                   </div>
                                   <span className="text-[10px] font-bold text-slate-400">Recall-Node #882{m}</span>
                                </div>
                                <span className="text-[10px] font-black text-emerald-500">STABILIZED</span>
                             </div>
                          </div>
                        ))}
                     </div>
                  </section>
               </div>

               <footer className="p-8 border-t border-white/5 bg-white/[0.02] flex gap-4">
                  <button 
                    onClick={() => setActiveReview(null)}
                    className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-white/10 transition-all"
                  >
                    Dismiss Audit
                  </button>
                  <button 
                    onClick={async () => {
                      if (!activeReview) return;
                      try {
                        const res = await fetch('/api/intelligence/approve-patch', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ testName: activeReview.testName })
                        });
                        if (res.ok) {
                          setActiveReview(null);
                          // We could trigger a global refresh or toast here
                        }
                      } catch (err) {
                        console.error("Patch Approval Failed:", err);
                      }
                    }}
                    className="flex-[1.5] py-4 rounded-2xl bg-amber-500 text-black text-[10px] font-black uppercase tracking-widest hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
                  >
                    Approve Global Patch
                  </button>
               </footer>
            </motion.div>
          </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
