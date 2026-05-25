"use client";

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  History, 
  Activity, 
  Sparkles, 
  Download, 
  Search,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { ComplianceVault } from '@/components/analytics/ComplianceVault';
import { IntelligenceAuditor } from '@/components/analytics/IntelligenceAuditor';
import { MissionChronicleList } from '@/components/audit/MissionChronicleList';

export default function AuditPage() {
  const [chronicles, setChronicles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/chronicles')
      .then(res => res.json())
      .then(data => {
        setChronicles(Array.isArray(data) ? data : []);
        setIsLoading(false);
      });
  }, []);

  const stats = {
    globalPassRate: chronicles.length > 0 
      ? Math.round((chronicles.filter(r => r.status === 'success').length / chronicles.length) * 100) 
      : 94,
    totalMissions: chronicles.length || 0,
    intelligence: {
       totalTokensUsed: 1245000,
       totalTokensSaved: 840000,
       efficiencyRatio: 0.68
    }
  };

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#8b5cf6] mb-2">
            <Shield size={16} />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Governance Center</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white">
            Sovereign <span className="text-[#8b5cf6]">Audit</span>
          </h1>
          <p className="text-slate-500 text-xs font-medium max-w-xl">
             Unified repository for non-repudiation event streams, regulatory density auditing, and cognitive operational intelligence.
          </p>
        </div>

        <div className="flex items-center gap-4">
           <button 
             onClick={() => window.open('/api/audit/export?format=pdf', '_blank')}
             className="px-6 py-3 rounded-2xl bg-white/[0.03] border border-white/10 text-white text-[11px] font-black uppercase tracking-widest hover:bg-white/[0.08] transition-all flex items-center gap-3 backdrop-blur-xl"
           >
             <Download size={14} className="text-[#8b5cf6]" />
             Export Audit Bundle
           </button>
           <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#8b5cf6] animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Vault Synchronized</span>
           </div>
        </div>
      </header>

      {/* 2. Intelligence ROI Section */}
      <section className="space-y-8">
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-[#8b5cf6]" />
              <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">Operational ROI HUD</h2>
           </div>
           <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Inference Decoupling Statistics</p>
        </div>
        <IntelligenceAuditor stats={stats.intelligence} />
      </section>

      {/* 3. Regulatory Compliance Vault */}
      <section className="space-y-6">
        <div className="bg-[#0a0c14]/30 border border-white/5 rounded-[3rem] p-12 backdrop-blur-3xl shadow-2xl">
           <ComplianceVault 
              passRate={stats.globalPassRate} 
              totalMissions={stats.totalMissions} 
           />
        </div>
      </section>

      {/* 4. Sovereign Mission Ledger */}
      <section className="space-y-8">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
            <div className="flex items-center gap-2">
               <History size={16} className="text-[#8b5cf6]" />
               <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">Sovereign Mission Ledger</h2>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            {/* Mission Stream (3/4) */}
            <div className="lg:col-span-3">
               <MissionChronicleList chronicles={chronicles} isLoading={isLoading} />
            </div>

            {/* Audit Context Sidebar (1/4) */}
            <aside className="space-y-8">
               <div className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-6">
                  <h3 className="text-[10px] font-black text-[#8b5cf6] uppercase tracking-widest">Audit Policy</h3>
                  <div className="space-y-4">
                     {[
                       { label: 'Retention', value: '365 Days' },
                       { label: 'Integrity', value: 'SHA-256' },
                       { label: 'Authority', value: 'Guardian v2' },
                     ].map((item) => (
                       <div key={item.label} className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.label}</span>
                          <span className="text-[10px] font-black text-white uppercase tracking-widest">{item.value}</span>
                       </div>
                     ))}
                  </div>
               </div>

               <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-blue-500/5 to-transparent border border-white/5 space-y-4">
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                     <Activity size={18} />
                  </div>
                  <h4 className="text-sm font-bold text-white italic">Neural Drift Detection</h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                     The audit ledger has identified a 4.2% increase in manual overrides. Recommending a policy refresh for core Auth modules.
                  </p>
               </div>
            </aside>
         </div>
      </section>
    </div>
  );
}
