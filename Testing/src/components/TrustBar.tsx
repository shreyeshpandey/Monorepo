'use client';

import React from 'react';
import { motion } from 'framer-motion';

const LOGOS = [
  "Lumina", "Vortex", "Nexus", "Synergy", "Aura", "Quantum", "Apex", "Zenith"
];

export default function TrustBar() {
  return (
    <div className="py-20 border-y border-white/5 bg-white/[0.02] overflow-hidden">
      <div className="container mx-auto px-6 mb-10 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-500">Trusted by fast-growing startups</p>
      </div>
      
      <div className="flex relative overflow-hidden">
        <motion.div 
          animate={{ x: [0, -1035] }}
          transition={{ 
            duration: 20, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="flex gap-20 items-center whitespace-nowrap"
        >
          {[...LOGOS, ...LOGOS].map((logo, i) => (
            <div key={i} className="text-3xl md:text-4xl font-bold font-outfit text-zinc-700 hover:text-zinc-400 transition-colors cursor-default">
              {logo}
            </div>
          ))}
        </motion.div>
        
        {/* Gradients to fade out the edges */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#0a0a0c] to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#0a0a0c] to-transparent z-10" />
      </div>
    </div>
  );
}
