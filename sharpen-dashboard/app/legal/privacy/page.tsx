"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/logo";
import { Shield, ChevronLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-300 py-20 px-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none -z-10">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full opacity-60" />
      </div>

      <div className="max-w-3xl mx-auto space-y-12">
        <header className="space-y-6">
          <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#8b5cf6] hover:underline">
            <ChevronLeft size={14} /> Back to Nexus
          </Link>
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-[#8b5cf6]/10 flex items-center justify-center text-[#8b5cf6]">
                <Shield size={24} />
             </div>
             <h1 className="text-4xl font-black text-white tracking-tight italic">Privacy <span className="text-[#8b5cf6]">Logic</span></h1>
          </div>
          <p className="text-slate-500 font-medium">Last Protocol Update: April 2026</p>
        </header>

        <section className="space-y-8 prose prose-invert prose-slate max-w-none">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white italic">1. Neural Data Collection</h2>
            <p className="text-sm leading-relaxed">
              TestMagic ("The Platform") only collects telemetry data essential for autonomous execution and neural healing. This includes test logs, DOM snapshots, and execution videos.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white italic">2. Purpose of Processing</h2>
            <p className="text-sm leading-relaxed">
              Data is processed locally within your VPC or our secure cloud clusters to:
              <ul className="list-disc pl-5 mt-4 space-y-2 opacity-80">
                <li>Synthesize autonomous healing patches.</li>
                <li>Identify optical drift patterns across mission horizons.</li>
                <li>Generate executive briefings for QA stakeholders.</li>
              </ul>
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white italic">3. Cognitive Sovereignty</h2>
            <p className="text-sm leading-relaxed">
              You retain 100% sovereignty over your test scripts and environment secrets. We do not sell your "Wisdom" (learned patterns) to third-party entities.
            </p>
          </div>
        </section>

        <footer className="pt-12 border-t border-white/5 flex items-center justify-between">
           <Logo compact />
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">© 2026 MagicEdtech Intelligence Hub</p>
        </footer>
      </div>
    </div>
  );
}
