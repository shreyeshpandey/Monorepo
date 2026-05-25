"use client";

import React from "react";
import { motion } from "framer-motion";

interface ScanTarget {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  type: "success" | "warning" | "danger" | "info";
}

interface TelemetryOverlayProps {
  targets: ScanTarget[];
  isScanning?: boolean;
}

export function TelemetryOverlay({ targets, isScanning }: TelemetryOverlayProps) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const colors = {
    success: "stroke-emerald-400 fill-emerald-400/10",
    warning: "stroke-amber-400 fill-amber-400/10",
    danger: "stroke-red-400 fill-red-400/10",
    info: "stroke-[#8b5cf6] fill-[#8b5cf6]/10",
  };

  const glowColors = {
    success: "bg-emerald-400",
    warning: "bg-amber-400",
    danger: "bg-red-400",
    info: "bg-[#8b5cf6]",
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden rounded-3xl">
      {/* Retinal Scan Line */}
      {isScanning && (
        <motion.div
          className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent shadow-[0_0_20px_rgba(139,92,246,0.5)] z-30"
          initial={{ top: "0%" }}
          animate={{ top: ["0%", "100%", "0%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
      )}

      {/* Target Bounding Boxes */}
      <svg className="w-full h-full">
        {targets.map((target) => (
          <g 
            key={target.id} 
            className="pointer-events-auto cursor-crosshair"
            onMouseEnter={() => setHoveredId(target.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* Retinal Pulse (On Hover) */}
            {hoveredId === target.id && (
              <g>
                {[1, 2, 3].map((i) => (
                  <motion.circle
                    key={i}
                    cx={target.x + target.width / 2}
                    cy={target.y + target.height / 2}
                    initial={{ r: 0, opacity: 0.5 }}
                    animate={{ r: 100 * i, opacity: 0 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut", delay: i * 0.2 }}
                    className={`${colors[target.type]} fill-transparent stroke-[0.5px]`}
                  />
                ))}
                <motion.line 
                  x1={target.x}
                  x2={target.x + target.width}
                  y1={target.y}
                  y2={target.y}
                  animate={{ y: [target.y, target.y + target.height, target.y] }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className={`${colors[target.type]} stroke-2 opacity-50`}
                />
              </g>
            )}

            {/* Main Bounding Box */}
            <motion.rect
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                strokeWidth: hoveredId === target.id ? 2 : 1.5
              }}
              exit={{ opacity: 0 }}
              x={target.x}
              y={target.y}
              width={target.width}
              height={target.height}
              className={`${colors[target.type]} transition-all duration-300`}
              strokeDasharray={hoveredId === target.id ? "0" : "4 4"}
            />

            {/* Corner Markers */}
            {[
              { x: target.x, y: target.y }, // Top Left
              { x: target.x + target.width, y: target.y }, // Top Right
              { x: target.x, y: target.y + target.height }, // Bottom Left
              { x: target.x + target.width, y: target.y + target.height }, // Bottom Right
            ].map((pos, i) => (
              <motion.circle
                key={i}
                initial={{ opacity: 0 }}
                animate={{ 
                  opacity: hoveredId === target.id ? 1 : [0.4, 1, 0.4],
                  scale: hoveredId === target.id ? 2 : 1
                }}
                transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }}
                cx={pos.x}
                cy={pos.y}
                r="2"
                className={`${glowColors[target.type]} transition-all duration-300`}
              />
            ))}

            {/* Data Label */}
            <foreignObject
              x={target.x}
              y={target.y - (hoveredId === target.id ? 35 : 25)}
              width="250"
              height="40"
              className="transition-all duration-300"
            >
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded bg-black/90 border backdrop-blur-md transition-all duration-300 ${
                  hoveredId === target.id ? "border-[#8b5cf6] scale-110" : "border-white/10"
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${glowColors[target.type]} animate-pulse`} />
                <span className="text-[9px] font-black uppercase tracking-widest text-white/90">
                  {target.label} {hoveredId === target.id && "• CORTEX_FOCUS"}
                </span>
              </motion.div>
            </foreignObject>
          </g>
        ))}
      </svg>

      {/* Ambient Grid Overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(11,15,26,0.4)_100%)]" />
    </div>
  );
}
