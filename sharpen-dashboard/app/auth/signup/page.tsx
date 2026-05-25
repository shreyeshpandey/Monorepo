"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/logo";
import { User, Mail, Lock, ArrowRight, Activity, Shield, Cpu } from "lucide-react";

export default function SignUpPage() {
  return (
    <div className="relative flex flex-col lg:flex-row bg-[#0b0f1a]">
      {/* 1. Cognitive Onboarding Panel (Left) */}
      <div className="w-full lg:w-1/2 relative flex-col justify-between p-12 lg:p-16 border-r border-white/5 min-h-screen hidden lg:flex">
        {/* Ambient Interstellar Glows */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none -z-10">
          <div className="absolute bottom-[-20%] left-[-20%] w-[100%] h-[100%] bg-[#8b5cf6]/5 blur-[120px] rounded-full" />
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/5 blur-[100px] rounded-full" />
        </div>
        
        <div className="relative z-10">
          <Logo />
        </div>

        <div className="relative z-10 space-y-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8b5cf6]/10 border border-[#8b5cf6]/20">
              <span className="w-1 h-1 rounded-full bg-[#8b5cf6] animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#8b5cf6]">System Initialization</span>
            </div>
            <h2 className="text-6xl font-black text-white leading-[0.95] tracking-tighter">
              Initialize Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8b5cf6] to-violet-400">Guardian.</span>
            </h2>
            <p className="text-lg text-slate-400 max-w-md font-medium leading-relaxed">
              Join the elite league of sovereign testers. Deploy autonomous agents that see, think, and heal your software ecosystem.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-4 pt-4">
            {[
              { icon: <Cpu size={18} />, title: "Cortex Access", desc: "Full Generative Patching", color: "text-[#8b5cf6]" },
              { icon: <Activity size={18} />, title: "Pulse Vision", desc: "Sub-pixel Drift Analysis", color: "text-blue-400" },
              { icon: <Shield size={18} />, title: "Governance", desc: "Immutable Audit Ledger", color: "text-emerald-400" },
            ].map((item, i) => (
              <motion.div 
                key={item.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + (i * 0.1) }}
                className="flex items-center gap-4 p-5 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group"
              >
                <div className={`w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}>
                  {item.icon}
                </div>
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">{item.title}</h4>
                  <p className="text-sm font-bold text-slate-200">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
           <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">
             Sovereign Mission: 001 • Eternal Guardian
           </p>
        </div>
      </div>

      {/* 2. Registration Terminal (Right) */}
      <div className="w-full lg:w-1/2 lg:fixed lg:top-0 lg:right-0 lg:h-screen flex items-center justify-center p-8 bg-[#0b0f1a] z-10 min-h-screen">
        {/* Background Grid */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
        />

        <div className="relative w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full space-y-8 relative z-10"
          >
            <div className="lg:hidden flex justify-center mb-10">
              <Logo />
            </div>

            <div className="relative group overflow-hidden bg-white/[0.03] border border-white/10 p-10 rounded-[3rem] backdrop-blur-3xl shadow-2xl">
              {/* Retinal Scan Line */}
              <motion.div 
                className="absolute left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent z-20 opacity-30"
                animate={{ top: ["0%", "100%"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />

              <div className="space-y-8 relative z-10">
                <div className="text-center lg:text-left">
                  <h3 className="text-2xl font-black text-white tracking-tight">Identity Creation</h3>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1">Initialize your secure protocol</p>
                </div>

                <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Full Operator Name</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#8b5cf6] transition-colors">
                        <User size={16} />
                      </div>
                      <input
                        type="text"
                        placeholder="Commander Shepard"
                        className="w-full bg-[#0d111c] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm text-white outline-none focus:border-[#8b5cf6] focus:ring-1 focus:ring-[#8b5cf6]/20 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Command Email</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#8b5cf6] transition-colors">
                        <Mail size={16} />
                      </div>
                      <input
                        type="email"
                        placeholder="nexus-id@sovereign.qa"
                        className="w-full bg-[#0d111c] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm text-white outline-none focus:border-[#8b5cf6] focus:ring-1 focus:ring-[#8b5cf6]/20 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Secure Pass-Key</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#8b5cf6] transition-colors">
                        <Lock size={16} />
                      </div>
                      <input
                        type="password"
                        placeholder="••••••••••••"
                        className="w-full bg-[#0d111c] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm text-white outline-none focus:border-[#8b5cf6] focus:ring-1 focus:ring-[#8b5cf6]/20 transition-all"
                      />
                    </div>
                  </div>

                  <div className="pt-4 space-y-4">
                    <Link
                      href="/dashboard"
                      className="w-full py-5 rounded-2xl bg-[#8b5cf6] text-white text-sm font-black flex items-center justify-center gap-2 hover:bg-[#7c3aed] transition-all active:scale-[0.98] group relative overflow-hidden shadow-2xl shadow-[#8b5cf6]/20"
                    >
                      <span className="relative z-10 flex items-center gap-2 uppercase tracking-[0.2em]">Begin Initialization <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /></span>
                      <motion.div 
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        animate={{ x: ['-100%', '200%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      />
                    </Link>
                    <p className="text-[10px] text-slate-600 text-center px-4 leading-relaxed">
                      By initializing, you accept the <Link href="/legal/terms" className="text-slate-400 hover:underline">Sovereign Charter</Link> and <Link href="/legal/privacy" className="text-slate-400 hover:underline">Privacy Protocols</Link>.
                    </p>
                  </div>
                </form>

                <div className="text-center">
                  <p className="text-xs text-slate-500 font-medium">
                    Already a Commander?{" "}
                    <Link href="/auth/signin" className="text-[#8b5cf6] font-bold hover:underline">Return to Nexus</Link>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
