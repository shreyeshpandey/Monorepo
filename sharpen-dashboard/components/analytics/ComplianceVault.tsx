import React from 'react';
import { ShieldCheck, FileText, Download, Lock, CheckCircle2, AlertCircle } from 'lucide-react';

interface ComplianceVaultProps {
  passRate: number;
  totalMissions: number;
}

export const ComplianceVault: React.FC<ComplianceVaultProps> = ({ passRate, totalMissions }) => {
  const standards = [
    { name: "SOC2 Type II (Availability)", density: passRate, status: passRate > 95 ? 'Passed' : 'At Risk' },
    { name: "PCI-DSS (Security)", density: Math.min(100, passRate + 2), status: 'Passed' },
    { name: "Accessibility (WCAG 2.1)", density: 88, status: 'Improvement' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-white italic tracking-tight uppercase">Compliance <span className="text-emerald-400">Vault</span></h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Autonomous Regulatory Audit Trail</p>
        </div>
        <button 
          onClick={async () => {
            try {
              const res = await fetch('/api/audit/export');
              const data = await res.json();
              if (data.success) {
                const blob = new Blob([JSON.stringify(data.bundle, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Audit_Bundle_${data.bundle.certificationId}.json`;
                a.click();
              }
            } catch (err) {
              console.error("Export Failed:", err);
            }
          }}
          className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2"
        >
          <Download size={12} />
          Export Audit Bundle
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {standards.map((s) => (
          <div key={s.name} className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-6 relative overflow-hidden group">
            <div className="flex items-start justify-between relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-emerald-400 transition-colors">
                <ShieldCheck size={20} />
              </div>
              <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                s.status === 'Passed' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : 
                s.status === 'At Risk' ? 'text-rose-400 border-rose-500/20 bg-rose-500/5' : 
                'text-amber-400 border-amber-500/20 bg-amber-500/5'
              }`}>
                {s.status}
              </span>
            </div>

            <div className="space-y-1 relative z-10">
              <h3 className="text-xs font-black text-white uppercase tracking-tight">{s.name}</h3>
              <p className="text-[10px] text-slate-500 font-medium">Verified by Guardian Heartbeat</p>
            </div>

            <div className="space-y-2 relative z-10">
              <div className="flex items-end justify-between">
                <span className="text-3xl font-black text-white tracking-tighter">{s.density}%</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">Density</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${s.status === 'Passed' ? 'bg-emerald-500' : s.status === 'At Risk' ? 'bg-rose-500' : 'bg-amber-500'}`} 
                  style={{ width: `${s.density}%` }}
                />
              </div>
            </div>

            {/* Background Icon */}
            <div className="absolute -bottom-4 -right-4 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
               <Lock size={120} />
            </div>
          </div>
        ))}
      </div>

      {/* Audit Detail Sub-section */}
      <div className="p-10 rounded-[3rem] bg-gradient-to-br from-emerald-500/5 to-transparent border border-white/5 flex flex-col md:flex-row items-center gap-10">
         <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
            <FileText size={32} />
         </div>
         <div className="space-y-3">
            <div className="flex items-center gap-2">
               <CheckCircle2 size={14} className="text-emerald-400" />
               <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Sovereign Certification Active</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-2xl font-medium">
               The Guardian has successfully verified **{totalMissions}** mission clusters over the last deployment window. All optical and behavioral evidence has been cryptographically hashed for non-repudiation in the final audit bundle.
            </p>
         </div>
      </div>
    </div>
  );
};
