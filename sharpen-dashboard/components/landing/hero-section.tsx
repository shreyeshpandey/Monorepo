"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const phrases = [
  "Agentically Aware → Executes",
  "Sight-Aware → Audits",
  "Sovereign Memory → Learns",
  "The Autonomous Guardian → Governs",
  "Sovereign • Sight-Aware • Self-Learning",
];

export function HeroSection() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative flex flex-col items-center justify-center py-20 lg:py-32 overflow-hidden bg-[var(--background)]">
      {/* Premium Background Mesh */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full animate-float" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 animate-bg-flow bg-gradient-to-tr from-indigo-500/5 via-transparent to-purple-500/5 opacity-50" />
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center px-4 max-w-4xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-2 mb-8 shadow-2xl backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-300">
            Next-Gen QA Intelligence
          </span>
        </div>

        <motion.h1 
          className="text-5xl lg:text-7xl font-black tracking-tight text-white mb-6 leading-[1.1]"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Where Testing Feels <br />
          <motion.span 
            className="animate-shimmer-text bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400"
            animate={{ backgroundPosition: ["0% center", "200% center"] }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          >
            Like Magic ✨
          </motion.span>
        </motion.h1>

        <div className="h-10 mb-10 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-xl lg:text-2xl font-medium text-slate-400"
            >
              {phrases[index]}
            </motion.p>
          </AnimatePresence>
        </div>

        <motion.div 
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <Link
            href="/auth/signup"
            className="w-full sm:w-auto rounded-2xl bg-[var(--accent)] px-8 py-4 text-sm font-bold text-white transition-all hover:shadow-[0_20px_40px_rgba(139,92,246,0.3)] hover:scale-[1.05] active:scale-95 shadow-lg"
          >
            Run Your First Test
          </Link>
          <Link
            href="/auth/signin"
            className="w-full sm:w-auto rounded-2xl bg-white/5 border border-white/10 px-8 py-4 text-sm font-bold text-white transition-all hover:bg-white/10 active:scale-95 backdrop-blur-md"
          >
            View Live Dashboard
          </Link>
        </motion.div>
      </motion.div>

      <motion.div 
        className="mt-20 w-full max-w-5xl mx-auto px-4 relative"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 0.5 }}
        viewport={{ once: true }}
      >
        <div className="relative group overflow-hidden rounded-t-[3rem] border-t border-x border-white/10 shadow-[0_-20px_80px_rgba(139,92,246,0.15)]">
          <img 
            src="/images/testmagic-mockup.png" 
            alt="TestMagic Dashboard Mockup" 
            className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] via-transparent to-transparent" />
        </div>
      </motion.div>
    </section>
  );
}
