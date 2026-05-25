"use client";

import React, { useState, useEffect } from "react";
import { 
  X, 
  Search, 
  Zap, 
  CheckCircle2, 
  Circle,
  Loader2,
  Monitor,
  Globe,
  Lock,
  Settings2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRunStore } from "@/lib/stores/run-store";
import { createPortal } from "react-dom";

interface RunLauncherProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RunLauncher({ isOpen, onClose }: RunLauncherProps) {
  const router = useRouter();
  const { setActiveRun } = useRunStore();
  const [testCases, setTestCases] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [requirement, setRequirement] = useState("");
  const [launchMode, setLaunchMode] = useState<'inventory' | 'requirement'>('inventory');
  const [loading, setLoading] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [syncPolicy, setSyncPolicy] = useState<'broadcast' | 'sandbox'>('broadcast');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && launchMode === 'inventory') {
      setLoading(true);
      fetch('/api/mcp/testcases?provider=zephyr')
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setTestCases(data.testCases || []);
            setSelectedIds(new Set(data.testCases.map((tc: any) => tc.id)));
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [isOpen, launchMode]);

  const toggleTest = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleLaunchLocal = async (mode: 'standard' | 'sovereign' = 'standard') => {
    setLaunching(true);
    const runId = `RUN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    setActiveRun(runId, 'executing');

    if (mode === 'sovereign') {
      const targetUrl = "https://app.studysharpen.com/";
      router.push(`/battle-deck?url=${encodeURIComponent(targetUrl)}&runId=${runId}&requirement=${encodeURIComponent(requirement)}`);
    } else {
      if (launchMode === 'requirement') {
         router.push(`/chronicles/${runId}?mode=requirement&sync=${syncPolicy}&text=${encodeURIComponent(requirement)}`);
      } else {
         router.push(`/chronicles/${runId}?sync=${syncPolicy}&selected=${Array.from(selectedIds).join(',')}`);
      }
    }
    onClose();
  };

  if (!isOpen || !mounted) return null;

  const content = (
    <div className="fixed inset-0 z-[999] flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md animate-in fade-in duration-500" onClick={onClose} />
      <aside className="relative w-full max-w-lg h-full bg-[#0b0f1a] border-l border-white/10 shadow-[-20px_0_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden animate-in slide-in-from-right duration-500 ease-out">
        <header className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02] backdrop-blur-xl">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-white tracking-tight">Launcher <span className="text-[#8b5cf6]">Command</span></h2>
            <p className="text-[10px] font-black uppercase tracking-widest text-[#8b5cf6]/60">Intelligent Journey Orchestration</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-rose-500/10 hover:text-rose-500 transition-all">
            <X size={20} />
          </button>
        </header>

        <div className="grid grid-cols-2 p-1.5 bg-white/5 mx-8 mt-8 rounded-2xl border border-white/5 flex-shrink-0">
          <button onClick={() => setLaunchMode('inventory')} className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${launchMode === 'inventory' ? 'bg-[#8b5cf6] text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>Inventory Selection</button>
          <button onClick={() => setLaunchMode('requirement')} className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${launchMode === 'requirement' ? 'bg-[#8b5cf6] text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>Requirement Synth</button>
        </div>

        {launchMode === 'inventory' ? (
          // ... (existing inventory code)
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="px-8 py-8 space-y-6 flex-shrink-0">
              <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#8b5cf6] transition-colors" size={16} />
                <input type="text" placeholder="Search tests..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-[#8b5cf6]/50 transition-all" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-8 pb-8 theme-scrollbar">
              {loading ? <Loader2 className="animate-spin mx-auto mt-20 text-[#8b5cf6]" /> : (
                <div className="space-y-2">
                  {testCases.filter(tc => tc.title.toLowerCase().includes(search.toLowerCase())).map((tc) => (
                    <div key={tc.id} onClick={() => toggleTest(tc.id)} className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${selectedIds.has(tc.id) ? "bg-[#8b5cf6]/10 border-[#8b5cf6]/20 text-white" : "bg-white/[0.02] border-white/5 text-slate-400"}`}>
                      {selectedIds.has(tc.id) ? <CheckCircle2 size={18} className="text-[#8b5cf6]" /> : <Circle size={18} className="text-slate-700" />}
                      <div className="flex-1">
                        <p className="text-xs font-bold">{tc.title}</p>
                        <p className="text-[9px] uppercase font-black opacity-40">{tc.id}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 p-8 space-y-6 overflow-y-auto theme-scrollbar">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Mission Requirement</label>
                <textarea 
                  value={requirement} 
                  onChange={(e) => setRequirement(e.target.value)} 
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleLaunchLocal('sovereign');
                    }
                  }}
                  placeholder="e.g. Verify the StudySharpen login flow and check for UI drift..." 
                  className="w-full h-64 bg-white/[0.03] border border-white/10 rounded-[2rem] p-8 text-sm text-white resize-none focus:outline-none focus:border-[#8b5cf6]/50 transition-all theme-scrollbar" 
                />
                <p className="text-[9px] font-medium text-slate-600 ml-4 italic">Press <span className="text-[#8b5cf6] font-black">Enter</span> to Deploy Guardian, <span className="text-[#8b5cf6] font-black">Shift+Enter</span> for new line.</p>
             </div>
          </div>
        )}

        <footer className="p-8 bg-white/[0.03] border-t border-white/5 grid grid-cols-2 gap-6 flex-shrink-0">
          <button onClick={() => handleLaunchLocal('standard')} disabled={launching} className="flex items-center justify-center gap-3 py-4 rounded-[1.25rem] bg-white/5 border border-white/10 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all">
            {launching ? <Loader2 className="animate-spin" size={18} /> : <Monitor size={18} />}
            <span>Standard</span>
          </button>
          <button onClick={() => handleLaunchLocal('sovereign')} disabled={launching} className="flex items-center justify-center gap-3 py-4 rounded-[1.25rem] bg-[#8b5cf6] text-xs font-black uppercase tracking-widest text-white hover:bg-[#7c3aed] transition-all shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            {launching ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
            <span>Deploy Guardian</span>
          </button>
        </footer>
      </aside>
    </div>
  );

  return createPortal(content, document.body);
}
