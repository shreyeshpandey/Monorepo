"use client";

import { motion } from "framer-motion";

const features = [
  {
    title: "Sovereign Synthesis",
    description: "Describe complex requirements in natural language. Our agents autonomously plan and orchestrate the exact unit journeys needed.",
    icon: "🤖",
    color: "from-blue-500/10 to-indigo-500/10",
    accent: "text-blue-400",
  },
  {
    title: "Sight-Aware Audit",
    description: "Gemini-powered vision analysis detects sub-pixel optical drift, verifying UI integrity beyond traditional DOM-based assertions.",
    icon: "👁️",
    color: "from-fuchsia-500/10 to-purple-500/10",
    accent: "text-fuchsia-400",
  },
  {
    title: "Cognitive Memory",
    description: "The Cognitive Loop enables the agent to remember and recall historical fixes, bypassing redundant synthesis to heal scripts instantly.",
    icon: "🧠",
    color: "from-amber-500/10 to-orange-500/10",
    accent: "text-amber-400",
  },
  {
    title: "Enterprise Nexus",
    description: "Synchronize mission intelligence across your enterprise social fabric with high-fidelity Slack, Teams, and Jira adapters.",
    icon: "🔌",
    color: "from-emerald-500/10 to-teal-500/10",
    accent: "text-emerald-400",
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function FeatureGrid() {
  return (
    <section className="py-20 lg:py-32 relative">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)] mb-2">Capabilities</p>
          <h2 className="text-4xl font-bold text-white tracking-tight">Magical Features</h2>
        </div>

        <motion.div 
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {features.map((f) => (
            <motion.article
              key={f.title}
              variants={item}
              whileHover={{ 
                y: -10,
                transition: { duration: 0.3 }
              }}
              className="group relative rounded-[2.5rem] border border-white/5 bg-[var(--surface-strong)] p-8 overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2.5rem]`} />
              <div className="absolute -right-8 -bottom-8 h-32 w-32 bg-white/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative z-10">
                <div className="text-5xl mb-8 transform group-hover:scale-110 transition-transform duration-500 flex items-center justify-center h-16 w-16 rounded-2xl bg-white/5 border border-white/10 shadow-xl">
                  {f.icon}
                </div>
                <h3 className={`text-xl font-bold text-white mb-4 group-hover:${f.accent} transition-colors`}>{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">
                  {f.description}
                </p>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
