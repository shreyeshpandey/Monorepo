"use client";

import React, { useState, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Square,
  ShieldCheck,
  Zap,
  Layout,
  Monitor,
  Cpu,
  RefreshCw,
  Search,
  Activity,
  ArrowRight,
} from "lucide-react";
import { NeuralStream, LogEntry } from "@/components/battle/NeuralStream";
import { TelemetryOverlay } from "@/components/battle/TelemetryOverlay";
import { usePersistentBaseline } from "@/lib/hooks/usePersistentBaseline";
import { useSearchParams } from "next/navigation";

function BattleDeckContent() {
  const [isDeploying, setIsDeploying] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [missionRequirement, setMissionRequirement] = useState("Analyse the landing page and explore cookie settings");
  const [isScanning, setIsScanning] = useState(false);
  const [targets, setTargets] = useState<any[]>([]);
  const searchParams = useSearchParams();

  const initialized = React.useRef(false);
  React.useEffect(() => {
    if (initialized.current) return;
    const resumeId = searchParams.get('resume');
    if (resumeId) {
      initialized.current = true;
      setLogs(prev => [...prev, {
        id: "resume-init",
        timestamp: new Date().toLocaleTimeString('en-US'),
        level: "info",
        message: `RESUMING MISSION: ${resumeId}`,
        subtext: "Hydrating session from DWP-2.0 snapshots...",
      }]);
      startSimulation();
    }
  }, [searchParams]);

  const projects = [
    { id: "sharpen", name: "StudySharpen Portal", url: "https://app.studysharpen.com/", icon: <Layout size={12} /> },
    { id: "wiki", name: "Wikipedia (Global)", url: "https://www.wikipedia.org", icon: <Search size={12} /> },
    { id: "custom", name: "Custom Nexus Node", url: "", icon: <Activity size={12} /> },
  ];

  const [selectedProject, setSelectedProject] = useState(projects[0]);
  const [url, setUrl] = useState(projects[0].url);
  const [activeUrl, setActiveUrl] = useState(projects[0].url);

  const handleProjectChange = (project: typeof projects[0]) => {
    setSelectedProject(project);
    setUrl(project.url);
    setActiveUrl(project.url);
    setLogs(prev => [...prev, {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: "info",
      message: `Cortex pivot: Switching to ${project.name}`,
      subtext: "Re-indexing baseline memory...",
    }]);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveUrl(url);
    setLogs(prev => [...prev, {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: "info",
      message: `Establishing connection to: ${url}`,
      subtext: "Bypassing firewall protocols...",
    }]);
  };

  const [currentSnapshot, setCurrentSnapshot] = useState<string | null>(null);
  const [isDriftDetected, setIsDriftDetected] = useState(false);
  const [diffMode, setDiffMode] = useState(false);

  const { baseline, updateBaseline, isInitialized } = usePersistentBaseline(selectedProject.id);

  const startSimulation = () => {
    if (isDeploying) return;
    setIsDeploying(true);
    setLogs([]);
    setTargets([]);
    setIsScanning(false);
    setIsDriftDetected(false);
    setCurrentSnapshot(null);

    const requirement = missionRequirement || "General observation";
    const resumeId = searchParams.get('resume');
    const endpoint = resumeId ? `/api/battle/resume?id=${resumeId}` : `/api/battle/execute?url=${encodeURIComponent(activeUrl)}&requirement=${encodeURIComponent(requirement)}`;
    
    const eventSource = new EventSource(endpoint);

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);

      setLogs(prev => [...prev, {
        id: Math.random().toString(),
        timestamp: data.timestamp,
        level: data.level,
        message: data.message,
        subtext: data.subtext,
        reasoning: data.reasoning,
      }]);

      if (data.screenshot) {
        setCurrentSnapshot(`data:image/png;base64,${data.screenshot}`);
      }

      if (data.message.includes("Searching") || data.message.includes("Ingesting")) {
        setIsScanning(true);
      }

      if (data.message.includes("Found")) {
        setTargets([
          { id: "1", x: 100, y: 150, width: 300, height: 80, label: "DRIFT: AUTH_GATEWAY_SHIFTED", type: "danger" },
        ]);
        setIsDriftDetected(true);
        setDiffMode(true);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      setIsDeploying(false);
      setIsScanning(false);
    };

    return () => eventSource.close();
  };

  const handleApprove = () => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: "success" as any,
      message: "COMMANDER AUTHORIZED: Updating Genesis Baseline...",
      subtext: "Permanent memory upgrade in progress.",
    }]);
    updateBaseline(targets, currentSnapshot || undefined);
    setIsDriftDetected(false);
    setDiffMode(false);
    setTargets(prev => prev.map(t => ({ ...t, type: "success", label: "BASELINE UPDATED" })));
  };

  const handleReject = () => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: "critical",
      message: "REGRESSION FLAGGED: Mission Aborted.",
      subtext: "Incident logged in Sovereign Audit Ledger.",
    }]);
    stopSimulation();
  };

  const stopSimulation = () => {
    setIsDeploying(false);
    setIsScanning(false);
    setTargets([]);
    setDiffMode(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] gap-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">

      {/* 1. Battle Deck Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#8b5cf6] shadow-[0_0_10px_#8b5cf6]" />
              <h1 className="text-2xl font-black text-white tracking-tighter uppercase">Battle Deck</h1>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Monitor size={12} /> Execution Hub / Live Nexus Stream
            </p>
          </div>

          <div className="h-8 w-[1px] bg-white/5 mx-2" />

          <div className="space-y-1 relative group/project">
            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-[#8b5cf6]">Project Identity</p>
            <button className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 hover:bg-[#8b5cf6]/20 transition-all cursor-pointer">
              {selectedProject.icon}
              <span className="text-[10px] font-black text-white uppercase tracking-wider">{selectedProject.name}</span>
              {isInitialized && (
                <div className="flex items-center gap-1.5 ml-1 pl-2 border-l border-white/10">
                  <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[8px] font-black text-emerald-500/80 tracking-widest uppercase">Genesis Active</span>
                </div>
              )}
              <ArrowRight size={10} className="text-[#8b5cf6] rotate-90 ml-1" />
            </button>

            {/* Dropdown Menu */}
            <div className="absolute top-full left-0 mt-2 w-56 rounded-2xl bg-[#0d111c] border border-white/5 shadow-2xl p-2 opacity-0 translate-y-2 pointer-events-none group-hover/project:opacity-100 group-hover/project:translate-y-0 group-hover/project:pointer-events-auto transition-all z-50 backdrop-blur-3xl">
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleProjectChange(p)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    selectedProject.id === p.id
                      ? "bg-[#8b5cf6] text-white shadow-lg shadow-[#8b5cf6]/20"
                      : "text-slate-500 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {p.icon}
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-6 px-6 py-3 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-md">
            {[
              { label: "Active Nodes", val: "1,422", color: "text-blue-400" },
              { label: "Latency", val: "18ms", color: "text-emerald-400" },
              { label: "Cortex Load", val: "8.2%", color: "text-[#8b5cf6]" },
            ].map(stat => (
              <div key={stat.label}>
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-600 mb-0.5">{stat.label}</p>
                <p className={`text-sm font-black tracking-tight ${stat.color}`}>{stat.val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Main Content Area */}
      <div className="flex-1 flex gap-6 min-h-0">

        {/* Nexus Viewport (Left) */}
        <div className="flex-[2] relative rounded-[2.5rem] bg-[#0d111c] border border-white/5 shadow-2xl overflow-hidden group flex flex-col">
          {/* Viewport Chrome */}
          <div className="h-14 bg-white/[0.03] border-b border-white/5 flex items-center px-6 gap-4 z-10">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/40" />
            </div>
            <form onSubmit={handleUrlSubmit} className="flex-1">
              <div className="bg-black/40 rounded-xl h-9 flex items-center px-4 gap-2 border border-white/5 group-focus-within:border-[#8b5cf6]/50 transition-all">
                <Search size={12} className="text-slate-600" />
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="bg-transparent border-none outline-none text-[11px] font-mono text-slate-300 w-full"
                />
              </div>
            </form>
            <button onClick={() => setActiveUrl(url)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
              <RefreshCw size={14} className="text-slate-600" />
            </button>
          </div>

          {/* Viewport Content */}
          <div className="flex-1 relative bg-white overflow-hidden flex items-center justify-center">
            {activeUrl ? (
              <iframe src={activeUrl} className="w-full h-full border-none" title="Nexus Viewport" />
            ) : (
              <div className="flex flex-col items-center gap-4 text-slate-300">
                <Monitor size={48} className="opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Awaiting Connection...</p>
              </div>
            )}

            <AnimatePresence>
              {currentSnapshot && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 bg-[#0d111c] z-10 flex items-center justify-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={currentSnapshot} alt="Live Telemetry Feed" className="w-full h-full object-contain" />
                  <div className="absolute top-4 right-4 flex items-center gap-2 px-2 py-1 rounded bg-red-500/80 text-[8px] font-black text-white uppercase tracking-widest animate-pulse">
                    <div className="w-1 h-1 rounded-full bg-white" />
                    Live Feed
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {diffMode && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.4 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-[#8b5cf6]/10 pointer-events-none mix-blend-difference"
                >
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(139,92,246,0.05)_10px,rgba(139,92,246,0.05)_20px)]" />
                </motion.div>
              )}
            </AnimatePresence>

            <TelemetryOverlay targets={targets} isScanning={isScanning} />
          </div>

          {/* Diff Badge */}
          <AnimatePresence>
            {diffMode && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute bottom-6 left-6 px-4 py-2 rounded-xl bg-red-500/90 text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-2xl z-40 backdrop-blur-md"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                Diff Mode Active: Baseline Mismatch Detected
              </motion.div>
            )}
          </AnimatePresence>

          {/* Environmental Glow */}
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-[#8b5cf6]/10 blur-[100px] rounded-full pointer-events-none" />
        </div>

        {/* Neural Stream (Right) */}
        <div className="flex-1 min-w-[400px]">
          <NeuralStream logs={logs} isThinking={isDeploying && logs.length < 10} />
        </div>
      </div>

      {/* 3. Command HUD (Bottom) */}
      <div className="p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 backdrop-blur-xl flex items-center justify-between">

        {/* Left: Tactical Requirement + Deploy/Abort + Drift Controls */}
        <div className="flex items-center gap-4">
          <div className="flex flex-col gap-2 min-w-[380px]">
            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-[#8b5cf6] ml-1">Tactical Requirement</p>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-white/[0.03] border border-white/5 rounded-2xl px-4 py-3 flex items-center gap-3 focus-within:border-[#8b5cf6]/50 transition-all">
                <Zap size={14} className="text-[#8b5cf6] shrink-0" />
                <input
                  type="text"
                  value={missionRequirement}
                  onChange={(e) => setMissionRequirement(e.target.value)}
                  placeholder="Define the Guardian objective..."
                  className="bg-transparent border-none outline-none text-xs font-bold text-slate-200 w-full placeholder:text-slate-600"
                />
              </div>

              {!isDeploying ? (
                <button
                  onClick={startSimulation}
                  className="px-6 py-3 rounded-2xl bg-[#8b5cf6] text-white text-sm font-black flex items-center gap-2 hover:bg-[#7c3aed] transition-all shadow-xl shadow-[#8b5cf6]/20 active:scale-[0.98] whitespace-nowrap"
                >
                  <Play size={16} fill="currentColor" />
                  <span className="uppercase tracking-[0.15em]">Deploy</span>
                </button>
              ) : (
                <button
                  onClick={stopSimulation}
                  className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-white text-sm font-black flex items-center gap-2 hover:bg-white/10 transition-all active:scale-[0.98] whitespace-nowrap"
                >
                  <Square size={16} fill="currentColor" />
                  <span className="uppercase tracking-[0.15em]">Abort</span>
                </button>
              )}
            </div>
          </div>

          <AnimatePresence>
            {isDriftDetected && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-2 pl-4 border-l border-white/10"
              >
                <button
                  onClick={handleApprove}
                  className="px-5 py-3 rounded-2xl bg-emerald-500 text-white text-sm font-black flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.98]"
                >
                  <ShieldCheck size={16} />
                  <span className="uppercase tracking-[0.15em]">Authorize</span>
                </button>
                <button
                  onClick={handleReject}
                  className="px-5 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm font-black hover:bg-rose-500/20 transition-all active:scale-[0.98]"
                >
                  <span className="uppercase tracking-[0.15em]">Flag</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="h-10 w-[1px] bg-white/5 mx-2" />

          <div className="flex items-center gap-2">
            {[
              { icon: <ShieldCheck size={16} />, label: "Self-Heal", active: isDeploying, onClick: () => {}, isToggled: false },
              { icon: <RefreshCw size={16} />, label: "Visual Diff", active: isDeploying, onClick: () => setDiffMode(!diffMode), isToggled: diffMode },
              { icon: <Activity size={16} />, label: "Compliance", active: isDeploying, onClick: () => {}, isToggled: false },
            ].map(tool => (
              <button
                key={tool.label}
                disabled={!tool.active}
                onClick={tool.onClick}
                className={`p-3 rounded-xl border transition-all flex items-center gap-2 ${
                  tool.active
                    ? tool.isToggled
                      ? "bg-[#8b5cf6] border-[#8b5cf6] text-white"
                      : "bg-white/5 border-white/10 text-[#8b5cf6] hover:border-[#8b5cf6]/50"
                    : "opacity-30 border-transparent text-slate-600 cursor-not-allowed"
                }`}
              >
                {tool.icon}
                {tool.isToggled && <span className="text-[10px] font-black uppercase tracking-widest">Active</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Mission Clock */}
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Mission Clock</p>
            <p className="text-sm font-black text-white tabular-nums">00:14:22:04</p>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-[#8b5cf6]/20 flex items-center justify-center relative">
            <div className="absolute inset-0 rounded-full border-2 border-[#8b5cf6] border-t-transparent animate-spin" />
            <Cpu size={20} className="text-[#8b5cf6]" />
          </div>
        </div>

      </div>
    </div>
  );
}

export default function BattleDeckPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex flex-col items-center justify-center space-y-4 opacity-40">
        <div className="h-10 w-10 border-4 border-white/10 border-t-[#8b5cf6] rounded-full animate-spin" />
        <p className="text-[10px] uppercase font-black tracking-widest text-slate-500">Syncing Sovereign Viewport...</p>
    </div>}>
      <BattleDeckContent />
    </Suspense>
  );
}
