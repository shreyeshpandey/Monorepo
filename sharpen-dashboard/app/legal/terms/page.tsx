"use client";

import React from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { FileText, ChevronLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-300 py-20 px-6 relative overflow-hidden">
      <div className="max-w-3xl mx-auto space-y-12 relative z-10">
        <header className="space-y-6">
          <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#8b5cf6] hover:underline">
            <ChevronLeft size={14} /> Back to Nexus
          </Link>
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-[#8b5cf6]/10 flex items-center justify-center text-[#8b5cf6]">
                <FileText size={24} />
             </div>
             <h1 className="text-4xl font-black text-white tracking-tight italic">Terms of <span className="text-[#8b5cf6]">Protocol</span></h1>
          </div>
          <p className="text-slate-500 font-medium">Effective Date: April 2026</p>
        </header>

        <section className="space-y-8 prose prose-invert prose-slate max-w-none">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white italic">1. License of Operation</h2>
            <p className="text-sm leading-relaxed">
              By accessing the TestMagic Nexus, you are granted a non-exclusive license to orchestrate autonomous missions and utilize the Cortex Intelligence engine for quality assurance.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white italic">2. Autonomous Agency</h2>
            <p className="text-sm leading-relaxed">
              You acknowledge that the TestMagic Agent operates with a degree of autonomy. While you set the mission goals, the agent determines the optimal execution path. We are not responsible for any "hallucinated" test steps that may occur during complex mission synthesis.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white italic">3. Acceptable Conduct</h2>
            <p className="text-sm leading-relaxed">
              The platform must not be used to orchestrate missions against infrastructure for which you do not have explicit authorization.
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
