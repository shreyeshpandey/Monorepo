"use client";

import React from "react";

export function NavIcon({ name }: { name: string }) {
  if (name === "Dashboard") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 5.5h7v5H4zM13 5.5h7v13h-7zM4 12.5h7v6H4z" />
      </svg>
    );
  }

  if (name === "Run Tests") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M7 5h10M9 5v4l-4.5 7.6A3 3 0 0 0 7.1 21h9.8a3 3 0 0 0 2.6-4.4L15 9V5" />
        <path d="M9 14h6" />
      </svg>
    );
  }

  if (name === "Results") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 19V9m7 10V5m7 14v-7" />
      </svg>
    );
  }

  if (name === "Archive") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
      </svg>
    );
  }

  if (name === "Stability") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4l3 3" />
        <path d="M12 2v4m0 12v4M2 12h4m12 0h4" />
      </svg>
    );
  }

  if (name === "Trends") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    );
  }

  // AI Insights / Default
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3l2.3 4.7L19 10l-4.7 2.3L12 17l-2.3-4.7L5 10l4.7-2.3z" />
    </svg>
  );
}
