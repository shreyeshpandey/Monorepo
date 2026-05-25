"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export function CTASection() {
  return (
    <section className="py-20 lg:py-40 relative overflow-hidden">
      {/* Background Glow */}
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[500px] bg-[var(--accent)]/10 blur-[120px] rounded-full pointer-events-none"
        animate={{ 
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <motion.div 
        className="max-w-4xl mx-auto px-4 text-center relative z-10"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <h2 className="text-4xl lg:text-6xl font-black text-white tracking-tight mb-8 leading-tight">
          Ready to experience <br />
          <span className="animate-shimmer-text bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400">TestMagic?</span>
        </h2>
        <p className="text-slate-400 text-lg lg:text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
          Join the next generation of quality assurance. Automate with intelligence, heal with precision, and ship with confidence.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/auth/signup"
              className="w-full sm:w-auto block rounded-2xl bg-[var(--accent)] px-12 py-5 text-base font-bold text-white transition-all shadow-[0_20px_40px_rgba(139,92,246,0.3)] hover:bg-indigo-500"
            >
              Get Started Now
            </Link>
          </motion.div>
          
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/auth/signin"
              className="w-full sm:w-auto block rounded-2xl bg-white/5 border border-white/10 px-12 py-5 text-base font-bold text-white transition-all hover:bg-white/10 backdrop-blur-md"
            >
              Guardian Sign In
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
