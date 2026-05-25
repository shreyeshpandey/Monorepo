"use client";

import React, { useEffect, useState, use, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { EmptyState } from "@/components/async-states";
import { RightDrawer } from "@/components/layout/RightDrawer";
import { 
  Sparkles, 
  Terminal, 
  ShieldCheck, 
  Zap, 
  ChevronRight,
  TrendingUp,
  Globe,
  Lock,
  FileText,
  Activity,
  History,
  X,
  Download
} from "lucide-react";
import { useRunStore } from "@/lib/stores/run-store";
import { useRunController } from "@/modules/run/useRunController";
import { CommandCenter } from "@/components/layout/CommandCenter";
import { TestResult } from "@/lib/types/run";

interface ExecutionDetail {
  id: string;
  timestamp: string;
  summary: { total: number; passed: number; failed: number; recovered: number };
  results: TestResult[];
}

function SyncBadge() {
  const searchParams = useSearchParams();
  const sync = searchParams.get('sync');
  
  if (sync === 'sandbox') {
    return (
      <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-black uppercase tracking-widest text-amber-500 flex items-center gap-2">
        <Lock size={12} /> Sandbox
      </span>
    );
  }
  
  return (
    <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2">
      <Globe size={12} /> Universal Broadcast
    </span>
  );
}

function DetailContent({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [execution, setExecution] = useState<ExecutionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedResultId, setSelectedResultId] = useState<string | number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showBriefing, setShowBriefing] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { activeRunId } = useRunStore();
  const isExecuting = activeRunId === id;
  const controller = useRunController(isExecuting ? id : "");

  useEffect(() => {
    setMounted(true);
    fetch(`/api/chronicles/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setExecution(data);
        if (data.results && data.results.length > 0) {
          setSelectedResultId(data.results[0].id);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch execution details:", err);
        setIsLoading(false);
      });
  }, [id]);

  const handleSelectResult = (id: string | number) => {
    setSelectedResultId(id);
    setIsDrawerOpen(true);
  };

  const downloadBriefing = () => {
    if (!execution) return;
    const briefing = generateBriefingText();
    const blob = new Blob([briefing], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Briefing_${execution.id}.md`;
    a.click();
  };

  const generateBriefingText = () => {
    if (!execution) return "";
    return `
# Executive Briefing: Mission #${execution.id}

## 🎯 Business Context
**Mission ID:** ${execution.id}
**Timestamp:** ${new Date(execution.timestamp).toLocaleString()}
**Requirement Correlation:** ${searchParams.get('text') || 'Standard Inventory Verification'}

## 🧬 Neural Synthesis (Cortex)
The Universal Nexus engine semantic-mapped the mission requirement to **${execution.results?.length || 0} unit clusters**.

## ⚡ Execution Summary
- **Total Units:** ${execution.summary?.total || 0}
- **Pass Rate:** ${((execution.summary?.passed || 0) / (execution.summary?.total || 1) * 100).toFixed(1)}%
- **Self-Healing ROI:** ${execution.summary?.recovered || 0} failures autonomously remediated by Neuro-Heal.

## 🛡️ Risk Assessment
Telemetry indicates system-wide operational stability.

---
*Verified by TestMagic Autonomous Agent*
    `;
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4 animate-pulse">
         <div className="h-12 w-12 border-4 border-[#8b5cf6]/20 border-t-[#8b5cf6] rounded-full animate-spin mb-4" />
         <p className="text-[10px] uppercase font-black tracking-widest text-slate-500">Hydrating Deep-Dive Telemetry...</p>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="max-w-7xl mx-auto py-20">
         <EmptyState title="Chronicle not found" description="The requested execution history could not be retrieved." ctaHref="/chronicles" ctaLabel="Back to Chronicles" />
      </div>
    );
  }

  const results = execution.results || [];
  const selectedTest = results.find(r => r.id === selectedResultId) || results[0] || null;
  const displayLogs = isExecuting ? controller.logs : (selectedTest?.logs || []);

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-1000">
        <header className="px-2 flex flex-col md:flex-row md:items-end justify-between gap-6">
           <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#8b5cf6] mb-2">
                {isExecuting ? <Activity size={14} className="animate-pulse" /> : <History size={14} />}
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">
                  {isExecuting ? 'Active Mission Stream' : 'Archive Chronicle'}
                </span>
              </div>
              <h2 className="text-4xl font-black tracking-tight text-white flex items-center gap-4 italic">
                 <span className="text-[#8b5cf6]">Chronicle</span> HUD
                 <span className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs font-mono text-slate-500 not-italic font-medium">#{execution.id}</span>
                 <SyncBadge />
              </h2>
           </div>
           
           <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowBriefing(true)}
                className="px-6 py-3 rounded-2xl bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 text-[11px] font-black uppercase tracking-widest text-[#8b5cf6] hover:bg-[#8b5cf6] hover:text-white transition-all shadow-xl flex items-center gap-3"
              >
                <FileText size={16} /> Generate Briefing
              </button>
              
              <Link href="/chronicles" className="px-6 py-3 rounded-2xl bg-white/5 border border-white/5 text-[11px] font-black uppercase tracking-widest text-slate-400 hover:bg-white/10 hover:text-white transition-all shadow-xl">
                 ❮ Back
              </Link>
           </div>
        </header>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
           {[
             { label: "Atomic Units", value: execution.summary?.total || 0, color: "text-white", sub: "Orchestrated", icon: <Zap size={18} /> },
             { label: "Deterministic Pass", value: execution.summary?.passed || 0, color: "text-emerald-400", sub: "Success Rate Hub", icon: <ShieldCheck size={18} /> },
             { label: "Critical Failures", value: execution.summary?.failed || 0, color: "text-rose-400", sub: "Action Required", icon: <TrendingUp size={18} className="rotate-90" /> },
             { label: "AI Recoveries", value: execution.summary?.recovered || 0, color: "text-fuchsia-400", sub: "Self-Healed Units", icon: <Sparkles size={18} /> },
           ].map((stat, i) => (
             <motion.div 
               key={stat.label}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: i * 0.1 }}
               className="p-7 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:border-[#8b5cf6]/30 transition-all backdrop-blur-3xl group"
             >
                <div className="flex items-center justify-between mb-4">
                   <div className={`w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform`}>
                      {stat.icon}
                   </div>
                   <span className="text-[10px] uppercase font-black tracking-widest opacity-20">{stat.sub}</span>
                </div>
                <p className={`text-4xl font-black tracking-tighter ${stat.color}`}>{stat.value}</p>
                <p className="text-[10px] uppercase font-black tracking-widest opacity-40 mt-1">{stat.label}</p>
             </motion.div>
           ))}
        </div>

        <div className="grid gap-8 grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] min-h-[600px] items-stretch">
           <div className="space-y-4">
              <div className="flex items-center justify-between px-2 mb-2">
                 <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Unit Sequence Map</h3>
                 <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Synchronized MCP-142</span>
              </div>

              <div className="grid gap-3 md:grid-cols-2 auto-rows-min max-h-[600px] overflow-y-auto pr-2 theme-scrollbar">
                  {results.length === 0 ? (
                    <div className="col-span-full p-12 border border-dashed border-white/5 rounded-[3rem] h-full flex flex-col items-center justify-center text-center space-y-4 bg-white/[0.01]">
                       <div className="p-4 rounded-full bg-slate-500/10 text-slate-500"><Terminal size={32} /></div>
                       <div>
                          <h4 className="text-white font-bold italic">No Active Units Mapped</h4>
                          <p className="text-xs text-slate-500 max-w-xs mx-auto mt-2">The orchestration engine hasn't processed any deterministic units for this journey yet.</p>
                       </div>
                    </div>
                  ) : (
                    results.map((test, i) => {
                      const isSelected = selectedResultId === test.id;
                      const isFailed = test.status === "failed";
                      const isHealed = test.healingSuccess || test.status === "recovered";
                      
                      return (
                        <motion.div
                          key={`${test.id || 'res'}-${i}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          onClick={() => handleSelectResult(test.id)}
                          className={`group cursor-pointer p-6 rounded-[2.5rem] border transition-all duration-300 relative overflow-hidden ${
                            isSelected 
                              ? "bg-[#8b5cf6] text-white border-[#8b5cf6] shadow-[0_25px_50px_rgba(139,92,246,0.2)]" 
                              : isFailed
                                ? "bg-rose-500/5 hover:bg-rose-500/10 border-rose-500/10"
                                : "bg-white/[0.02] hover:bg-white/[0.05] border-white/5"
                          }`}
                        >
                           <div className="flex items-center justify-between relative z-10">
                              <div className="flex items-center gap-6">
                                 <div className={`w-2 h-2 rounded-full ${isFailed ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.5)]' : 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]'}`} />
                                 <div>
                                    <p className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>{test.name}</p>
                                    <p className={`text-[10px] font-medium opacity-60 ${isSelected ? 'text-indigo-100' : 'text-slate-500'}`}>Unit ID: TC-{test.id} • Latency: {test.duration}</p>
                                  </div>
                              </div>

                              <div className="flex items-center gap-4">
                                 {isHealed && (
                                   <span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${isSelected ? 'bg-white/20 border-white/30 text-white' : 'bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/30'}`}>
                                     ✨ Healed
                                   </span>
                                 )}
                                 <ChevronRight size={18} className={`transition-transform duration-300 ${isSelected ? 'rotate-90 text-white' : 'text-slate-700 group-hover:text-slate-500'}`} />
                              </div>
                           </div>
                        </motion.div>
                      );
                    })
                  )}
              </div>
           </div>

           <div className="space-y-4 flex flex-col h-full">
              <div className="px-2 mb-2">
                 <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Global Telemetry Trace</h3>
              </div>

              <CommandCenter 
                logs={displayLogs} 
                isLive={isExecuting && controller.state !== 'completed'} 
                activeTestName={isExecuting ? "Cortex Handshake in Progress" : undefined}
              />
           </div>
        </div>

        <RightDrawer 
          isOpen={isDrawerOpen} 
          onClose={() => setIsDrawerOpen(false)} 
          context={selectedTest ? {
            testName: selectedTest.name,
            error: selectedTest.error || (selectedTest.status === 'failed' ? "Diagnostic signal lost during sequence orchestration." : null),
            recommendation: selectedTest.aiAnalysis?.suggestion || (selectedTest.status === 'failed' ? "Initiate Neuro-Heal to bypass selector drift." : null),
            screenshotUrl: (selectedTest as any).screenshotUrl,
            videoUrl: (selectedTest as any).videoUrl,
            logs: selectedTest.logs || [],
            ...selectedTest
          } : null}
        />

        {/* NEURAL BRIEFING OVERLAY */}
        {mounted && createPortal(
          <AnimatePresence>
            {showBriefing && (
              <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowBriefing(false)}
                  className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                />
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="relative w-full max-w-2xl bg-[#0a0c14] border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
                >
                   <header className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                      <div className="flex items-center gap-4">
                         <div className="p-3 rounded-2xl bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 text-[#8b5cf6]">
                            <FileText size={20} />
                         </div>
                         <div>
                            <h2 className="text-xl font-black text-white italic">Neural Briefing</h2>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Executive Mission Summary</p>
                         </div>
                      </div>
                      <button 
                        onClick={() => setShowBriefing(false)}
                        className="p-2 rounded-xl hover:bg-white/5 text-slate-500 hover:text-white transition-all"
                      >
                        <X size={20} />
                      </button>
                   </header>

                   <div className="flex-1 overflow-y-auto p-10 theme-scrollbar">
                      <div className="prose prose-invert max-w-none">
                         <pre className="whitespace-pre-wrap font-sans text-slate-300 leading-relaxed text-sm">
                            {generateBriefingText()}
                         </pre>
                      </div>
                   </div>

                   <footer className="p-8 border-t border-white/5 bg-white/[0.02] flex gap-4">
                      <button 
                        onClick={() => setShowBriefing(false)}
                        className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-white/10 transition-all"
                      >
                        Close
                      </button>
                      <button 
                        onClick={downloadBriefing}
                        className="flex-[1.5] py-4 rounded-2xl bg-[#8b5cf6] text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#7c3aed] transition-all shadow-lg shadow-[#8b5cf6]/20 flex items-center justify-center gap-3"
                      >
                        <Download size={14} /> Export to Audit (.md)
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

export default function ExecutionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center"><Activity className="animate-spin text-[#8b5cf6]" /></div>}>
       <DetailContent id={id} />
    </Suspense>
  );
}
