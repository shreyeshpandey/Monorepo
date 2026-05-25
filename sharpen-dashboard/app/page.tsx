"use client";

import { motion } from "framer-motion";
import { NeuralMap } from "@/components/visualization/NeuralMap";
import { LandingNavbar } from "@/components/layout/LandingNavbar";
import { Logo } from "@/components/logo";
import Link from "next/link";
import { 
  Zap, 
  Search,
  ArrowRight,
  ChevronRight,
  Eye,
  Lock,
  ShieldCheck,
  Sparkles
} from "lucide-react";

/**
 * SectionReveal: Wraps sections in a smooth "Blur-to-Focus" entrance
 */
function SectionReveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function LaunchpadPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <LandingNavbar />
      
      {/* ─── 1. HERO (DRAMATIC ENTRANCE) ───────────────────── */}
      <section className="relative flex flex-col items-center text-center pt-44 pb-16 px-6">
        {/* Layered ambient glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] pointer-events-none -z-10">
          <div className="absolute inset-0 bg-[#8b5cf6]/15 blur-[160px] rounded-full" />
          <div className="absolute inset-[20%] bg-indigo-500/10 blur-[120px] rounded-full" />
        </div>

        {/* Eyebrow badge */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6] animate-pulse shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
          <span className="text-[10px] font-black uppercase tracking-[0.35em] text-slate-400">
            Protocol v2.4 · Autonomous Guardian Active
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
        </motion.div>

        {/* Hero headline — calibrated sizing */}
        <motion.h1 
          initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-4xl text-[2.75rem] sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white leading-[1.0] mb-6"
        >
          The World's First<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8b5cf6] via-violet-400 to-indigo-400">
            Sovereign QA
          </span>
          <br />Intelligence Platform
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-xl text-slate-400 text-base md:text-lg font-medium leading-relaxed mb-10"
        >
          Transcend traditional automation. TestMagic combines high-fidelity browser orchestration, sub-pixel optical vision, and recursive cognitive memory into a single autonomous agent.
        </motion.p>

        {/* CTAs */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-20"
        >
          <Link 
            href="/auth/signup"
            className="group px-8 py-4 rounded-2xl bg-[#8b5cf6] text-white text-sm font-black uppercase tracking-[0.15em] hover:scale-105 active:scale-95 transition-all shadow-[0_10px_40px_rgba(139,92,246,0.35)] flex items-center gap-3"
          >
            Deploy Your Guardian
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link 
            href="/nexus"
            className="px-8 py-4 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-sm font-black uppercase tracking-[0.15em] hover:bg-white/[0.08] hover:border-white/20 transition-all backdrop-blur-xl"
          >
            Watch Intelligence Loop
          </Link>
        </motion.div>

        {/* Trust/Stats bar */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="w-full max-w-3xl grid grid-cols-3 gap-px bg-white/5 rounded-3xl overflow-hidden"
        >
          {[
            { label: "Missions Executed", value: "1,542" },
            { label: "Autonomous Recovery Rate", value: "94.2%" },
            { label: "Audit Density", value: "100%" },
          ].map((stat) => (
            <div key={stat.label} className="bg-[#0b0f1a] px-6 py-5 text-center">
              <p className="text-xl md:text-2xl font-black text-white tabular-nums">{stat.value}</p>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-600 mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ─── 2. NEURAL MAP (LIVE DEMO) ──────────────────────── */}
      <section id="nexus" className="max-w-7xl mx-auto px-6 pt-6 pb-24">
        <SectionReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-[10px] font-black text-[#8b5cf6] uppercase tracking-[0.4em] mb-2">Live Cognitive Engine</p>
              <h2 className="text-3xl font-black text-white tracking-tight">
                The Neural <span className="text-[#8b5cf6]">Map</span>
              </h2>
            </div>
            <div className="flex gap-3">
              <StatusChip label="Nexus Online" color="emerald" />
              <StatusChip label="Cortex Synced" color="violet" />
            </div>
          </div>

          <NeuralMap showInternalHeading={false} />
        </SectionReveal>
      </section>

      {/* ─── 3. SOVEREIGN PILLARS ───────────────────────────── */}
      <section id="pillars" className="max-w-7xl mx-auto px-6 pb-32">
        <SectionReveal>
          <div className="text-center mb-16">
            <p className="text-[10px] font-black text-[#8b5cf6] uppercase tracking-[0.4em] mb-3">Architectural Intelligence</p>
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
              Built for Total System Integrity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <PillarCard 
              icon={Search}
              label="The Nexus"
              title="Mission Synthesis"
              description="Describe business intent in natural language. The Nexus autonomously maps it to exact test unit clusters — no script selection required."
            />
            <PillarCard 
              icon={Zap}
              label="The Cortex"
              title="Neuro-Healing Engine"
              description="When regression is detected, the Cortex synthesizes a generative patch, verifies it, and ingests the successful fix into the Sovereign Memory bank."
              featured
            />
            <PillarCard 
              icon={Eye}
              label="The Pulse"
              title="Optical Verification"
              description="Sub-pixel drift analysis powered by Gemini Vision. We detect layout shifts and color anomalies that DOM-based tools are completely blind to."
            />
          </div>
        </SectionReveal>
      </section>

      {/* ─── 4. SOVEREIGN LEDGER (COMPLIANCE CTA) ──────────── */}
      <section id="compliance" className="max-w-7xl mx-auto px-6 pb-20">
        <SectionReveal>
          <div className="relative p-10 md:p-16 rounded-[3rem] bg-gradient-to-b from-[#8b5cf6]/8 to-[#8b5cf6]/3 border border-[#8b5cf6]/20 overflow-hidden">
            {/* Grid pattern overlay */}
            <div 
              className="absolute inset-0 opacity-[0.025] pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '32px 32px' }} 
            />
            
            <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1 space-y-4 text-center lg:text-left">
                <div className="flex items-center gap-2 justify-center lg:justify-start text-[#8b5cf6]">
                  <ShieldCheck size={14} />
                  <span className="text-[10px] font-black uppercase tracking-[0.3em]">Governance Protocol</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                  The Sovereign <span className="text-[#8b5cf6]">Ledger</span>
                </h3>
                <p className="text-slate-400 text-base font-medium leading-relaxed max-w-lg mx-auto lg:mx-0">
                  Every cognitive decision, autonomous patch, and execution result is cryptographically logged. Immutable audit trails for SOC2 and PCI-DSS compliance — verified by the Guardian.
                </p>
                <div className="flex flex-wrap gap-6 justify-center lg:justify-start pt-2">
                  <div>
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-0.5">Audit Density</p>
                    <p className="text-2xl font-black text-white">100%</p>
                  </div>
                  <div className="w-px bg-white/5 hidden lg:block" />
                  <div>
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-0.5">Integrity Model</p>
                    <p className="text-2xl font-black text-emerald-400">SHA-256</p>
                  </div>
                  <div className="w-px bg-white/5 hidden lg:block" />
                  <div>
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-0.5">Compliance Vault</p>
                    <p className="text-2xl font-black text-white">Operational</p>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-[1.75rem] bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 flex items-center justify-center text-[#8b5cf6]">
                  <Lock size={36} />
                </div>
                <Link 
                  href="/audit"
                  className="px-7 py-3.5 rounded-xl bg-white/[0.06] border border-white/10 text-white text-[11px] font-black uppercase tracking-widest hover:bg-white/[0.12] hover:border-white/20 transition-all flex items-center gap-2"
                >
                  Enter Vault
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </SectionReveal>
      </section>

      {/* ─── 5. FOOTER ─────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col items-center md:items-start gap-3">
            <Logo />
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest text-center md:text-left">The World's First Sovereign QA Intelligence Platform</p>
          </div>
          <div className="flex items-center gap-8">
            <Link href="/documentation" className="text-[12px] font-bold text-slate-500 hover:text-white transition-colors">Documentation</Link>
            <Link href="/audit" className="text-[12px] font-bold text-slate-500 hover:text-white transition-colors">Compliance Vault</Link>
            <Link href="/auth/signin" className="text-[12px] font-bold text-slate-500 hover:text-white transition-colors">Sign In</Link>
          </div>
          <p className="text-[10px] font-bold text-slate-700 uppercase tracking-[0.3em]">
            Protocol: Sovereign · Mission: Eternal
          </p>
        </div>
      </footer>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────

function StatusChip({ label, color }: { label: string; color: "emerald" | "violet" }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.02] border border-white/5 backdrop-blur-sm">
      <span className={`w-1.5 h-1.5 rounded-full ${color === "emerald" ? "bg-emerald-500" : "bg-[#8b5cf6]"} animate-pulse`} />
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
  );
}

function PillarCard({ icon: Icon, label, title, description, featured = false }: any) {
  return (
    <div className={`relative p-8 rounded-[2.5rem] border transition-all group overflow-hidden ${
      featured 
        ? "bg-[#8b5cf6]/8 border-[#8b5cf6]/25 hover:border-[#8b5cf6]/40" 
        : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10"
    }`}>
      {featured && (
        <div className="absolute top-5 right-5">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8b5cf6]/15 border border-[#8b5cf6]/30">
            <Sparkles size={9} className="text-[#8b5cf6]" />
            <span className="text-[8px] font-black text-[#8b5cf6] uppercase tracking-widest">Core Engine</span>
          </span>
        </div>
      )}
      
      {/* Icon */}
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-colors ${
        featured ? "bg-[#8b5cf6]/15 text-[#8b5cf6]" : "bg-white/5 text-slate-400 group-hover:text-white"
      }`}>
        <Icon size={22} />
      </div>

      {/* Label */}
      <p className={`text-[9px] font-black uppercase tracking-[0.3em] mb-1 ${featured ? "text-[#8b5cf6]" : "text-slate-600"}`}>
        {label}
      </p>

      {/* Title */}
      <h3 className="text-xl font-black text-white tracking-tight mb-3">{title}</h3>

      {/* Description */}
      <p className="text-slate-500 text-sm font-medium leading-relaxed group-hover:text-slate-400 transition-colors">
        {description}
      </p>

      {/* Bottom glow on featured */}
      {featured && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-32 h-16 bg-[#8b5cf6]/20 blur-[30px] rounded-full" />
      )}
    </div>
  );
}

