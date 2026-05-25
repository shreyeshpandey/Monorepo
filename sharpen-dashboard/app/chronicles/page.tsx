"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Sparkles } from "lucide-react";
import { MissionChronicleList } from "@/components/audit/MissionChronicleList";

interface ExecutionSummary {
  missionId: string;
  requirement: string;
  url: string;
  timestamp: string;
  startTime: string;
  status: "success" | "failed" | "running";
  totalTokens?: number;
  totalCost?: number;
  isCompromised?: boolean;
}

function ArchiveContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter");
  const searchQuery = searchParams.get("search")?.toLowerCase();
  
  const [executions, setExecutions] = useState<ExecutionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/chronicles")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setExecutions(data.map(d => ({
              ...d,
              timestamp: d.startTime // Alignment for UI
          })));
        } else {
          setExecutions([]);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch history:", err);
        setExecutions([]);
        setIsLoading(false);
      });
  }, []);

  const filteredExecutions = executions.filter(run => {
    const matchesFilter = !filter 
      || (filter === 'failed' && run.status === 'failed')
      || (filter === 'success' && run.status === 'success');
    
    const matchesSearch = !searchQuery 
      || run.requirement?.toLowerCase().includes(searchQuery)
      || run.missionId.toLowerCase().includes(searchQuery);

    return matchesFilter && matchesSearch;
  });

  const setFilter = (f: string | null) => {
    if (f) {
      router.push(`/chronicles?filter=${f}`);
    } else {
      router.push('/chronicles');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20 animate-in fade-in duration-1000">
        <section className="flex-1 space-y-12">
          <header className="px-2 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-1">
              <h2 className="text-4xl font-black tracking-tight text-white italic">Journey Archive</h2>
              <p className="text-sm font-bold text-[#8b5cf6] uppercase tracking-widest mt-2">Sovereign Ledger of Autonomous Missions</p>
            </div>
            
            <div className="flex items-center gap-2 bg-white/[0.03] p-1.5 rounded-2xl border border-white/5 backdrop-blur-xl">
               {[
                 { label: 'All', value: null, icon: null },
                 { label: 'Failed', value: 'failed', icon: <AlertTriangle size={12} className="text-rose-500" /> },
                 { label: 'Success', value: 'success', icon: <Sparkles size={12} className="text-emerald-400" /> },
               ].map((btn) => {
                 const isActive = filter === btn.value;
                 return (
                   <button
                     key={btn.label}
                     onClick={() => setFilter(btn.value)}
                     className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                       isActive 
                        ? "bg-[#8b5cf6] text-white shadow-lg shadow-[#8b5cf6]/20" 
                        : "text-slate-500 hover:text-white hover:bg-white/5"
                     }`}
                   >
                     {btn.icon}
                     {btn.label}
                   </button>
                 );
               })}
            </div>
          </header>

          <MissionChronicleList 
            chronicles={filteredExecutions as any} 
            isLoading={isLoading} 
            onSelect={(id) => router.push(`/chronicles/${id}`)}
            onResume={(id) => router.push(`/battle-deck?resume=${id}`)}
          />
        </section>
    </div>
  );
}

export default function ArchivePage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex flex-col items-center justify-center space-y-4 opacity-40">
        <div className="h-10 w-10 border-4 border-white/10 border-t-[#8b5cf6] rounded-full animate-spin" />
        <p className="text-[10px] uppercase font-black tracking-widest text-slate-500">Syncing Sovereign Vault...</p>
    </div>}>
      <ArchiveContent />
    </Suspense>
  );
}
