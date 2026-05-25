"use client";

import { useRunController } from "./useRunController";
import { RunHeader } from "./components/RunHeader";
import { RunTimeline } from "./components/RunTimeline";
import { FailurePanel } from "./components/FailurePanel";
import { PatternPanel } from "./components/PatternPanel";
import { RecommendationPanel } from "./components/RecommendationPanel";
import { BarChart2 } from "lucide-react";

interface RunPageProps {
  runId: string;
}

/**
 * RunPage: The center of the "Run Journey".
 * Orchestrates presentational components and applies the RunState 
 * machine logic to surface the most relevant diagnostic data.
 */
export function RunPage({ runId }: RunPageProps) {
  const { 
    run, 
    state, 
    actions, 
    failures, 
    patterns, 
    recommendations 
  } = useRunController(runId);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-700">
      {/* 1. Orchestration Header */}
      <RunHeader 
        run={run} 
        state={state} 
        onRetry={actions.retry} 
      />

      <div className="grid grid-cols-12 gap-8 items-start">
        {/* 2. Primary Execution & Intelligence Column */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          {/* Real-time Timeline */}
          <section>
            <RunTimeline steps={run.steps} state={state} />
          </section>
          
          {/* Post-Execution Diagnostics */}
          {(state === 'completed' || state === 'critical' || state === 'analyzing') && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in zoom-in-95 duration-500 delay-300">
               <PatternPanel 
                 patterns={patterns} 
                 onSelect={actions.selectPattern} 
               />
               <RecommendationPanel 
                 recommendations={recommendations} 
               />
             </div>
          )}
        </div>

        {/* 3. Exception & Interaction Column */}
        <aside className="col-span-12 lg:col-span-4 sticky top-12">
          <FailurePanel 
            failures={failures} 
            state={state} 
            onSelect={actions.selectFailure} 
          />
          
          <div className="mt-8 p-6 rounded-3xl bg-white/[0.02] border border-white/5 flex flex-col items-center text-center space-y-4">
             <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-400">
                <BarChart2 className="w-6 h-6" />
             </div>
             <div className="space-y-1">
                <h4 className="text-xs font-bold text-white">Full Cluster Report</h4>
                <p className="text-[10px] text-slate-500">Download the detailed execution telemetry and AI diagnostic trace.</p>
             </div>
             <button className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all">
                Export Trace
             </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
