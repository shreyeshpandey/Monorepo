"use client";

import React from "react";

interface HealingChartProps {
  percentage: number; // 0 to 100
  label?: string;
}

export function HealingChart({ percentage, label = "AI Healing" }: HealingChartProps) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <div className="relative h-24 w-24">
        {/* Background Circle */}
        <svg className="h-full w-full transform -rotate-90">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-200"
          />
          {/* Progress Circle with Glow */}
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="var(--accent)"
            strokeWidth="8"
            strokeDasharray={circumference}
            style={{ strokeDashoffset: offset, transition: "stroke-dashoffset 1s ease-in-out" }}
            strokeLinecap="round"
            fill="transparent"
            className="drop-shadow-[0_0_8px_rgba(124,58,237,0.5)]"
          />
        </svg>
        {/* Percentage Text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold tracking-tighter text-slate-900">
            {percentage}%
          </span>
        </div>
      </div>
      {label && <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>}
    </div>
  );
}
