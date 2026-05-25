import React from "react";
import { LandingNavbar } from "@/components/layout/LandingNavbar";
import { 
  BookOpen, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  Layers, 
  Search,
  Eye,
  Lock,
  ChevronRight
} from "lucide-react";
import Link from "next/link";

/**
 * DocumentationPage: The Sovereign Intelligence Repository.
 * 
 * Provides an architectural deep-dive into the TestMagic ecosystem.
 */
export default function DocumentationPage() {
  return (
    <div className="relative min-h-screen bg-[#0b0f1a]">
      <LandingNavbar />

      <main className="max-w-7xl mx-auto px-6 pt-48 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-16">
          {/* Sidebar Navigation (Sticky) */}
          <aside className="hidden lg:block space-y-12 h-fit sticky top-48">
            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 opacity-60">Architecture</h3>
              <nav className="flex flex-col gap-3">
                <DocLink label="Introduction" active />
                <DocLink label="The Nexus (Synthesis)" />
                <DocLink label="The Cortex (Healing)" />
                <DocLink label="The Pulse (Vision)" />
                <DocLink label="The Guardian (Governance)" />
              </nav>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 opacity-60">Protocols</h3>
              <nav className="flex flex-col gap-3">
                <DocLink label="SSE Telemetry" />
                <DocLink label="MCP Tooling" />
                <DocLink label="Sovereign Ledger" />
              </nav>
            </div>
          </aside>

          {/* Content Area */}
          <div className="lg:col-span-3 space-y-24">
            <section className="space-y-8">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[#8b5cf6]/10 border border-[#8b5cf6]/20">
                <BookOpen size={14} className="text-[#8b5cf6]" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8b5cf6]">System Intelligence Manual</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-white italic uppercase tracking-tighter">
                Sovereign <span className="text-[#8b5cf6]">Intelligence</span>
              </h1>
              <p className="text-xl text-slate-400 font-medium italic leading-relaxed max-w-3xl">
                TestMagic is not a testing tool; it is a sentient quality gateway. This documentation outlines the neural pathways and autonomous protocols that govern the world's first sovereign QA intelligence platform.
              </p>
            </section>

            <hr className="border-white/5" />

            {/* Core Pillars Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <DocFeature 
                icon={Search}
                title="Mission Synthesis (Nexus)"
                content="The Nexus engine utilizes Gemini 1.5 Flash to map natural language business requirements to exact unit clusters. It performs semantic normalization to ensure your 'Intent' becomes 'Execution' without manual intervention."
              />
              <DocFeature 
                icon={Zap}
                title="Autonomous Healing (Cortex)"
                content="When a regression is detected, the Cortex triggers a generative repair cycle. It synthesizes high-confidence patches, verifies them in a virtual sandbox, and ingests successful outcomes into the Sovereign Memory bank."
              />
              <DocFeature 
                icon={Eye}
                title="Optical Verification (Pulse)"
                content="Sub-pixel drift analysis powered by vision-capable models. We monitor the visual integrity of your application beyond the DOM, detecting layout shifts and accessibility anomalies in real-time."
              />
              <DocFeature 
                icon={ShieldCheck}
                title="Non-Repudiation (Guardian)"
                content="The Sovereign Guardian enforces platform-wide quality governance. Every decision, heal, and execution is recorded in a tamper-proof ledger, providing an immutable audit trail for compliance."
              />
            </div>

            {/* CTA Section */}
            <section className="p-12 rounded-[3rem] bg-gradient-to-br from-[#8b5cf6]/10 to-transparent border border-white/10 flex flex-col items-center text-center space-y-8">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-[#8b5cf6]">
                <Cpu size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-white uppercase tracking-tight italic">Ready to Initialize?</h3>
                <p className="text-slate-500 font-medium italic max-w-lg">
                  Deploy your first autonomous guardian and witness the evolution of quality assurance.
                </p>
              </div>
              <Link 
                href="/auth/signup"
                className="px-10 py-4 rounded-2xl bg-[#8b5cf6] text-white text-sm font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl"
              >
                Start Mission Ignition
              </Link>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 text-center">
         <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">
            System Documentation v1.0 | Verified by Guardian
         </p>
      </footer>
    </div>
  );
}

function DocLink({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <button className={`text-left text-[13px] font-bold tracking-tight transition-colors ${active ? "text-white flex items-center gap-2" : "text-slate-500 hover:text-slate-300"}`}>
      {active && <div className="w-1 h-3 bg-[#8b5cf6] rounded-full" />}
      {label}
    </button>
  );
}

function DocFeature({ icon: Icon, title, content }: any) {
  return (
    <div className="space-y-4">
      <div className="w-12 h-12 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-center text-[#8b5cf6]">
        <Icon size={20} />
      </div>
      <h3 className="text-xl font-black text-white italic tracking-tight uppercase">{title}</h3>
      <p className="text-slate-400 font-medium italic leading-relaxed text-sm">
        {content}
      </p>
    </div>
  );
}
