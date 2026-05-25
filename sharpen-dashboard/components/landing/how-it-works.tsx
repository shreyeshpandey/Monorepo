"use client";

import { motion } from "framer-motion";

const steps = [
  { title: "Give Goal", icon: "💬", description: "Human intent starting point" },
  { title: "Agent Plans", icon: "🧠", description: "Reasoning & path selection" },
  { title: "Playwright Executes", icon: "🚀", description: "Browser-level interaction" },
  { title: "TestMagic Heals", icon: "🩹", description: "Semantic auto-recovery" },
  { title: "AI Explains", icon: "✨", description: "Insight & report delivery" },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
};

const item = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: { type: "spring" as const, stiffness: 100 } },
};

export function HowItWorks() {
  return (
    <section className="py-20 lg:py-32 overflow-hidden bg-slate-950/30 relative">
       {/* Background accent */}
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[300px] bg-purple-500/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <motion.div 
          className="text-center mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)] mb-2">Process</p>
          <h2 className="text-4xl font-bold text-white tracking-tight">How TestMagic Works</h2>
        </motion.div>

        <div className="relative">
          {/* Horizontal Line for Desktop */}
          <motion.div 
            className="hidden lg:block absolute top-[32px] left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent z-0"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            viewport={{ once: true }}
          />
          
          <motion.div 
            className="grid lg:grid-cols-5 gap-12 relative z-10"
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            {steps.map((step, i) => (
              <motion.div key={step.title} className="flex flex-col items-center group text-center" variants={item}>
                <div className="relative mb-8">
                  <motion.div 
                    className="h-16 w-16 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center text-3xl shadow-2xl relative z-10 group-hover:bg-[var(--accent-soft)] group-hover:border-[var(--accent)]/50 transition-all duration-500"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    {step.icon}
                  </motion.div>
                  
                  {/* Step Number Dot */}
                  <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-[var(--accent)] text-white text-[10px] flex items-center justify-center font-bold border-4 border-slate-950 shadow-lg">
                    {i + 1}
                  </div>

                  {/* Flow Arrow (Desktop) */}
                  {i < steps.length - 1 && (
                    <motion.div 
                      className="hidden lg:block absolute top-1/2 -right-16 -translate-y-1/2 text-white/20"
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + (i * 0.2) }}
                      viewport={{ once: true }}
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </motion.div>
                  )}
                </div>
                
                <h4 className="text-base font-bold text-white mb-2 group-hover:text-[var(--accent)] transition-colors">
                  {step.title}
                </h4>
                <p className="text-xs text-slate-500 max-w-[120px] leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
