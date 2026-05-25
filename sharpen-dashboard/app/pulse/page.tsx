"use client";

import React, { useState, useEffect } from "react";
import { Activity, Zap, TrendingUp, ShieldCheck, Microscope } from "lucide-react";
import { StabilityChart, VolumeChart } from "@/components/analytics/StabilityChart";
import { FlakyMatrix } from "@/components/analytics/FlakyMatrix";
import { OpticalDriftMonitor } from "@/components/analytics/OpticalDriftMonitor";
import { ExecutiveDashboard } from "@/components/analytics/ExecutiveDashboard";
import { ComplianceVault } from "@/components/analytics/ComplianceVault";
import { Eye, Briefcase, Shield } from "lucide-react";

export default function PulsePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeWindow, setTimeWindow] = useState('14');

  useEffect(() => {
    async function fetchPulse() {
      try {
        const res = await fetch('/api/pulse');
        const json = await res.json();
        if (json.success) {
          setData(json);
        }
      } catch (err) {
        console.error("Pulse Sync Error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPulse();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4">
        <Activity className="text-[#8b5cf6] animate-pulse" size={48} />
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Synchronizing Telemetry...</span>
      </div>
    );
  }

  const { stats, trends, topFlaky } = data || { stats: {}, trends: [], topFlaky: [] };

  return (
    <div className="flex-1 flex flex-col p-8 space-y-8 max-w-7xl mx-auto w-full scrollbar-hide overflow-y-auto pb-24">
      {/* Header & Controls */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Microscope className="text-[#8b5cf6]" size={24} />
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase">The Pulse</h1>
          </div>
          <p className="text-slate-500 text-sm font-medium max-w-xl leading-relaxed">
            Unifying grounded execution telemetry with Cortex intelligence to visualize systemic stability and behavioral drift.
          </p>
        </div>

        <div className="flex p-1 bg-white/[0.03] border border-white/5 rounded-2xl">
          {['14', '30', '90'].map((val) => (
            <button
              key={val}
              onClick={() => setTimeWindow(val)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                timeWindow === val ? 'bg-[#8b5cf6] text-white shadow-lg shadow-[#8b5cf6]/20' : 'text-slate-500 hover:text-white'
              }`}
            >
              {val}D
            </button>
          ))}
        </div>
      </header>

      {/* Executive Overview Fold */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-2">
           <Briefcase className="text-[#8b5cf6]" size={16} />
           <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">Executive Overview</h2>
        </div>
        <ExecutiveDashboard stats={stats} />
      </section>

      {/* KPI Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Global Pass Rate", value: `${stats.globalPassRate}%`, icon: TrendingUp, color: "text-emerald-400" },
          { label: "Recovery Success", value: `${stats.recoveryRate}%`, icon: Zap, color: "text-[#8b5cf6]" },
          { label: "Optical Drift", value: `${stats.visualDriftRate}%`, icon: Eye, color: "text-rose-400" },
          { label: "Stability Risk", value: stats.flakyCount, icon: Activity, color: "text-amber-400" },
          { label: "Total Missions", value: stats.totalMissions, icon: ShieldCheck, color: "text-blue-400" },
        ].map((kpi, idx) => (
          <div key={idx} className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-2 group hover:bg-white/[0.04] transition-all">
            <div className="flex items-center justify-between">
              <kpi.icon size={18} className="text-slate-600 group-hover:text-white transition-colors" />
              <span className={`text-xl font-black ${kpi.color}`}>{kpi.value}</span>
            </div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Stability Trend */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">Architecture Stability Trend</h2>
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#8b5cf6]" />
                  <span className="text-[10px] font-bold text-slate-500">Pass Rate</span>
               </div>
            </div>
          </div>
          
          <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] overflow-hidden p-4">
            <StabilityChart data={trends} />
            <VolumeChart data={trends} />
          </div>
        </section>

        {/* Flaky Matrix Sidebar */}
        <aside className="space-y-4">
           <h2 className="text-xs font-black text-white uppercase tracking-[0.2em] px-2">Anomalies Detected</h2>
           <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-6 min-h-[500px]">
              <FlakyMatrix data={topFlaky} />
              
              <div className="mt-8 p-4 rounded-2xl bg-[#8b5cf6]/5 border border-[#8b5cf6]/10">
                <div className="flex items-center gap-2 mb-2">
                  <Zap size={14} className="text-[#8b5cf6]" />
                  <span className="text-[10px] font-black text-white uppercase">Cortex Recommendation</span>
                </div>
                <p className="text-[10px] leading-relaxed text-slate-400 font-medium">
                  System detected a 12% drift in Authentication flows across the 14-day window. Recommend immediate 'Auto-Heal' cycle for prioritized critical modules.
                </p>
              </div>
           </div>
        </aside>
      </div>

      {/* Optical Drift Lab */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-2">
           <Eye className="text-[#8b5cf6]" size={16} />
           <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">Optical Drift Laboratory</h2>
        </div>
        <div className="bg-white/[0.02] border border-white/5 rounded-[3rem] p-8">
           <OpticalDriftMonitor drifts={data?.opticalDrifts || []} />
        </div>
      </section>

      {/* Compliance & Governance Vault */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-2">
           <Shield className="text-[#8b5cf6]" size={16} />
           <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">Compliance & Governance Vault</h2>
        </div>
        <div className="bg-[#0a0c14]/30 border border-white/5 rounded-[3rem] p-10 backdrop-blur-3xl">
           <ComplianceVault 
              passRate={stats.globalPassRate} 
              totalMissions={stats.totalMissions} 
           />
        </div>
      </section>
    </div>
  );
}
