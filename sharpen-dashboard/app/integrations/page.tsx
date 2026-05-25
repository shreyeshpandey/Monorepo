"use client";

import React, { useState, useEffect } from "react";
import { 
  Zap, 
  ShieldCheck, 
  ShieldAlert, 
  RefreshCw, 
  Database, 
  GitBranch, 
  Activity,
  CheckCircle2,
  AlertCircle,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";

export default function AdapterCommandCenter() {
  const [handshakes, setHandshakes] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const runAudit = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/adapters/handshake");
      const data = await res.json();
      if (data.success) {
        setHandshakes(data.adapters);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    runAudit();
  }, []);

  const adapters = [
    { 
      id: 'zephyr', 
      name: 'Zephyr Squad', 
      type: 'TCM Provider', 
      icon: <Database size={24} />,
      description: 'Central test case inventory and execution status synchronization.'
    },
    { 
      id: 'jira', 
      name: 'Atlassian Jira', 
      type: 'Defect Management', 
      icon: <CheckCircle2 size={24} />,
      description: 'Autonomous bug creation and artifact linking for failed runs.'
    },
    { 
      id: 'slack', 
      name: 'Slack Enterprise', 
      type: 'Social Broadcast', 
      icon: <Activity size={24} />,
      description: 'Real-time mission status and high-fidelity failure alerts in shared channels.'
    },
    { 
      id: 'teams', 
      name: 'Microsoft Teams', 
      type: 'Social Broadcast', 
      icon: <Activity size={24} />,
      description: 'Automated executive summaries and recovery pulses for project teams.'
    },
    { 
      id: 'github', 
      name: 'GitHub Action', 
      type: 'CI Orchestration', 
      icon: <GitBranch size={24} />,
      description: 'Remote trigger and telemetry ingestion for CI/CD workflows.'
    }
  ];

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-1000">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-4xl font-black tracking-tight text-white italic">Adapter <span className="text-[#8b5cf6]">Command</span></h2>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Universal MCP Connectivity Hub</p>
        </div>
        <button 
          onClick={runAudit}
          disabled={refreshing}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white hover:bg-white/10 transition-all active:scale-95 disabled:opacity-50"
        >
          {refreshing ? <Loader2 className="animate-spin" size={14} /> : <RefreshCw size={14} />}
          {refreshing ? "Auditing Connections..." : "Run Global Handshake"}
        </button>
      </header>

      {/* Connection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {adapters.map((adapter, i) => {
          const status = handshakes[adapter.id];
          const isConnected = status?.success;
          
          return (
            <motion.div 
              key={adapter.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group relative p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:border-[#8b5cf6]/20 hover:bg-[#8b5cf6]/[0.02] transition-all duration-500 overflow-hidden"
            >
              {/* Status Glow */}
              <div className={`absolute -top-24 -right-24 w-64 h-64 blur-[100px] transition-opacity duration-1000 ${isConnected ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`} />

              <div className="flex flex-col gap-6 relative z-10">
                <div className="flex items-start justify-between">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isConnected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-white/5 text-slate-500 border border-white/10'}`}>
                    {adapter.icon}
                  </div>
                  <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border text-[9px] font-black uppercase tracking-widest transition-all ${
                    loading ? 'bg-white/5 border-white/10 text-slate-500' :
                    isConnected ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 
                    'bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-slate-700 animate-pulse' : isConnected ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-rose-400'}`} />
                    {loading ? "Checking..." : isConnected ? "Synchronized" : "Connection Fault"}
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black text-white">{adapter.name}</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#8b5cf6]/60">{adapter.type}</p>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  {adapter.description}
                </p>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap size={12} className={isConnected ? 'text-[#8b5cf6]' : 'text-slate-600'} />
                    <span className="text-[10px] font-bold text-slate-500 tracking-tight">
                      {isConnected ? "Direct REST Integration" : "Network Protocol Unknown"}
                    </span>
                  </div>
                  <button className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-[#8b5cf6] hover:border-[#8b5cf6] transition-all">
                    Settings
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Global Intelligence Stats */}
      <section className="p-10 rounded-[3rem] bg-gradient-to-br from-[#8b5cf6]/5 to-transparent border border-[#8b5cf6]/10 flex flex-col md:flex-row items-center gap-10">
         <div className="w-20 h-20 rounded-[2rem] bg-[#8b5cf6]/10 flex items-center justify-center text-[#8b5cf6] shrink-0">
            <ShieldCheck size={40} />
         </div>
         <div className="space-y-4 text-center md:text-left">
            <h4 className="text-2xl font-black text-white italic">Secure <span className="text-[#8b5cf6]">Interlink</span> Protocol</h4>
            <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
               All MCP adapters utilize the **Universal Handshake Pattern**, ensuring encrypted state exchange between your private clusters and the TestMagic orchestration layer.
            </p>
         </div>
      </section>
    </div>
  );
}
