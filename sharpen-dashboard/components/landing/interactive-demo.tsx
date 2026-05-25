"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

export function InteractiveDemo() {
  const [logs, setLogs] = useState<{ type: string; message: string; testName?: string }[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [userInput, setUserInput] = useState("");
  const terminalRef = useRef<HTMLDivElement>(null);

  const startDemo = async () => {
    if (isLive) return;
    setIsLive(true);
    setLogs([]);
    
    try {
      const response = await fetch("/api/run-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: userInput.trim(),
          cycleId: "mock-cycle",
          testIds: [] // Let agent select
        }),
      });

      if (!response.body) throw new Error("No response stream");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      // Add "Agent Initializing" log
      setLogs([{ type: "intel", message: "🧠 TestMagic Agent initializing..." }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.replace(/^data: /, "").trim();
          if (!trimmed) continue;

          try {
            const payload = JSON.parse(trimmed);
            
            // Map real log payload to demo log format
            if (payload.type === "log") {
              // Prioritize backend semantic type, fallback to inference
              const type = payload.logType || (
                payload.message.includes('✅') ? 'success' :
                payload.message.includes('❌') ? 'error' :
                payload.message.includes('🔁') ? 'retry' :
                payload.testName === 'System' || payload.message.includes('🧠') ? 'intel' :
                'exec'
              );

              // Artificial stagger for readability (simulate real-time typing/processing)
              await new Promise(r => setTimeout(r, 150));
              
              setLogs((prev) => [...prev, { 
                type: type, 
                message: payload.message,
                testName: payload.testName 
              }]);
            } else if (payload.type === "error") {
              setLogs((prev) => [...prev, { type: "error", message: `❌ Critical Error: ${payload.message}` }]);
            }
          } catch (e) {
            console.error("Parse error", e);
          }
        }
      }
    } catch (error) {
      console.error("Stream error", error);
      setLogs((prev) => [...prev, { type: "error", message: "❌ Connection to agent lost." }]);
    } finally {
      setIsLive(false);
    }
  };

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <section className="py-20 lg:py-32 bg-slate-950/50">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-4 py-1.5 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400">Live Execution</span>
          </div>
          <h2 className="text-4xl font-bold text-white tracking-tight">Real Playwright Interaction</h2>
          <p className="mt-4 text-slate-400 max-w-2xl mx-auto">
            Witness the actual agentic engine running real-time browser steps, handling failures, and syncing results.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          {/* Controls */}
          <motion.div 
            className="panel rounded-[2rem] p-8 flex flex-col justify-center bg-[var(--surface-strong)]"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-bold text-white mb-4">Command the Agent</h3>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Describe your testing goal in plain English. Watch as TestMagic plans the execution, handles failures, and heals locators automatically.
            </p>
            
            <div className="relative mb-6">
              <input
                type="text"
                placeholder="Test quiz flow..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && startDemo()}
                className="w-full rounded-2xl bg-white/5 border border-white/10 px-6 py-5 pr-16 text-white outline-none focus:border-[var(--accent)] transition-all shadow-inner"
              />
              <motion.button
                onClick={startDemo}
                disabled={isLive || !userInput.trim()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="absolute right-2 top-2 bottom-2 rounded-xl bg-[var(--accent)] px-6 text-white hover:bg-indigo-500 transition-colors font-bold text-xs shadow-lg disabled:opacity-50"
              >
                {isLive ? "Thinking..." : "Run"}
              </motion.button>
            </div>
            
            <div className="flex flex-wrap gap-2 opacity-60">
              {['"Test login"', '"Verify checkout"', '"Check profile"'].map(s => (
                <button 
                  key={s} 
                  onClick={() => setUserInput(s.replace(/"/g, ''))}
                  className="px-3 py-1 rounded-full bg-white/5 text-[10px] text-slate-400 hover:text-white transition-colors border border-white/5"
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Terminal */}
          <motion.div 
            className="rounded-[2rem] bg-black p-1 shadow-2xl shadow-purple-500/10"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="bg-[#050816] rounded-[1.9rem] h-full flex flex-col overflow-hidden border border-white/5 relative">
               <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/5 to-transparent pointer-events-none" />
              
              <div className="bg-slate-900/50 px-6 py-4 border-b border-white/5 flex items-center justify-between relative z-10">
                <div className="flex gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-500/50" />
                  <div className="h-3 w-3 rounded-full bg-amber-500/50" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500/50" />
                </div>
                <div className="flex items-center gap-2">
                   {isLive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                   <span className="text-[10px] font-mono text-slate-500 tracking-widest uppercase">
                     {isLive ? 'Agent Online' : 'testmagic-runner v1.0'}
                   </span>
                </div>
              </div>
              
              <div 
                ref={terminalRef}
                className="p-6 flex-1 min-h-[400px] max-h-[500px] overflow-y-auto space-y-3 font-mono text-sm scroll-smooth relative z-10"
              >
                <AnimatePresence initial={false}>
                  {logs.length === 0 && !isLive && (
                    <motion.div 
                      className="h-full flex flex-col items-center justify-center text-slate-600"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.3 }}
                      exit={{ opacity: 0 }}
                    >
                      <span className="text-4xl mb-4">🕹️</span>
                      <p className="text-xs uppercase tracking-[0.2em] font-bold">Awaiting command...</p>
                    </motion.div>
                  )}
                  
                  {logs.map((log, i) => (
                    <motion.div 
                      key={i} 
                      className={`flex items-start gap-3 transition-colors ${
                        log.type === 'error' ? 'text-rose-400 font-bold' :
                        log.type === 'success' ? 'text-emerald-400 font-bold' :
                        log.type === 'retry' ? 'text-amber-300 font-bold' :
                        log.type === 'intel' ? 'text-indigo-300' :
                        'text-slate-300'
                      }`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <span className="opacity-20 text-[10px] mt-1 select-none">[{i+1}]</span>
                      <span className="flex-1 leading-relaxed">
                        {log.testName && log.testName !== 'System' && log.testName !== 'Agent Reasoning' && (
                          <span className="text-[10px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded mr-2 uppercase tracking-tighter opacity-70">
                            {log.testName}
                          </span>
                        )}
                        {log.message}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {isLive && (
                  <motion.div 
                    className="flex items-center gap-2 text-indigo-400 py-4 border-t border-white/5 opacity-50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
                    <span className="text-[10px] uppercase font-bold tracking-[0.2em] animate-pulse">TestMagic Intelligence Streaming...</span>
                  </motion.div>
                )}

                {!isLive && logs.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-6 p-6 rounded-3xl bg-[#8b5cf6] border border-white/20 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white">
                        <Sparkles size={20} />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-black text-white italic">Session Synthesized</p>
                        <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest">Ready for Chronicle Archiving</p>
                      </div>
                    </div>
                    <Link 
                      href="/auth/signup"
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-white text-[10px] font-black uppercase tracking-widest text-[#8b5cf6] hover:bg-slate-100 transition-all active:scale-95"
                    >
                      Save to Chronicles
                    </Link>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
