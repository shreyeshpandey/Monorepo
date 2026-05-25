import React from 'react';
import { motion } from 'framer-motion';

export const Logo: React.FC<{ className?: string; compact?: boolean }> = ({ 
  className = "", 
  compact = false 
}) => {
  return (
    <div className={`flex items-center gap-4 group cursor-pointer ${className}`}>
      {/* 1. THE APERTURE & ORBITS */}
      <div className={`relative flex items-center justify-center ${compact ? 'h-9 w-9' : 'h-11 w-11'}`}>
        
        {/* Asymmetric Patrol & Synchronized Swallow */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute"
            animate={{ 
              // Each particle does a different number of orbits (2, 3, 4) in the same cycle
              rotate: [0, 360 * (2 + i), 360 * (2 + i)], 
            }}
            transition={{ 
              duration: 7,
              repeat: Infinity,
              ease: "linear",
              times: [0, 0.85, 1]
            }}
          >
            <motion.div 
              animate={{ 
                x: [compact ? 16 : 22, compact ? 16 : 22, 0], 
                opacity: [0, 1, 1, 0],
                scale: [0.3, 1, 1, 0]
              }}
              transition={{ 
                duration: 7,
                repeat: Infinity,
                times: [0, 0.1, 0.85, 0.95]
              }}
              className="w-1 h-1 rounded-full bg-white shadow-[0_0_8px_white]" 
            />
          </motion.div>
        ))}

        {/* Rotating Aperture Blades */}
        <motion.svg 
          viewBox="0 0 24 24" 
          className="absolute inset-0 w-full h-full"
          animate={{ 
            rotate: [0, 360],
            color: ["rgba(255,255,255,0.1)", "rgba(139,92,246,0.4)", "rgba(255,255,255,0.1)"]
          }}
          transition={{ 
            rotate: { duration: 25, repeat: Infinity, ease: "linear" },
            color: { duration: 7, repeat: Infinity, ease: "easeInOut" }
          }}
          fill="currentColor"
        >
          <path d="M12 2L4.5 20.5h15L12 2z" className="opacity-20" />
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="0.5" />
        </motion.svg>

        {/* The Neural Pupil - The "Swallow" Heartbeat */}
        <motion.div 
          animate={{ 
            scale: [1, 1, 0.4, 1.6, 1], // The "Swallow" snap
            backgroundColor: ["#ffffff", "#ffffff", "#8b5cf6", "#8b5cf6", "#ffffff"],
            boxShadow: [
              "0 0 10px rgba(255,255,255,0.5)", 
              "0 0 10px rgba(255,255,255,0.5)",
              "0 0 5px rgba(139,92,246,1)", 
              "0 0 40px rgba(139,92,246,1)",
              "0 0 10px rgba(255,255,255,0.5)"
            ]
          }}
          transition={{ 
            duration: 7, 
            repeat: Infinity, 
            times: [0, 0.85, 0.88, 0.92, 1] 
          }}
          className={`relative z-10 rounded-full ${compact ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5'}`}
        >
          <div className="absolute inset-0 rounded-full animate-ping bg-[#8b5cf6]/20" />
        </motion.div>

        {/* Ambient Glow */}
        <motion.div 
          animate={{ opacity: [0.05, 0.15, 0.05] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute inset-0 bg-[#8b5cf6] blur-2xl rounded-full" 
        />
      </div>

      {/* 2. TYPOGRAPHY WITH RETINAL SCAN & NEURAL BREATH */}
      <div className="flex flex-col relative overflow-hidden group">
        <motion.span 
          animate={{ 
            scale: [1, 1.01, 1],
            opacity: [0.9, 1, 0.9]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className={`${compact ? 'text-sm' : 'text-base'} font-black tracking-[-0.01em] text-white flex items-center relative`}
        >
          TEST
          <span className="bg-gradient-to-r from-white to-[#8b5cf6] bg-clip-text text-transparent ml-0.5">
            MAGIC
          </span>
          
          {/* Horizontal Retinal Scan Beam */}
          <motion.div 
            className="absolute left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent z-20 opacity-0 group-hover:opacity-100"
            animate={{ top: ["-10%", "110%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
        </motion.span>
        
        <span className={`${compact ? 'text-[6px]' : 'text-[7px]'} font-black uppercase tracking-[0.4em] text-slate-500 -mt-0.5 opacity-70`}>
          Visionary Intelligence
        </span>
      </div>
    </div>
  );
};
