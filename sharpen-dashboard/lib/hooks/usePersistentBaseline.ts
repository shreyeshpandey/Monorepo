"use client";

import { useState, useEffect } from "react";

interface BaselineState {
  projectId: string;
  timestamp: string;
  targets: any[];
  snapshot?: string;
}

/**
 * usePersistentBaseline: The 'Evolving Truth' hook.
 * Manages permanent storage and retrieval of Genesis Baselines.
 */
export function usePersistentBaseline(projectId: string) {
  const [baseline, setBaseline] = useState<BaselineState | null>(null);

  // Load baseline on mount or project change
  useEffect(() => {
    const stored = localStorage.getItem(`sovereign_baseline_${projectId}`);
    if (stored) {
      try {
        setBaseline(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse Sovereign baseline memory:", e);
      }
    } else {
      setBaseline(null);
    }
  }, [projectId]);

  /**
   * updateBaseline: Permanently overwrites the Genesis Truth for this project.
   */
  const updateBaseline = (targets: any[], snapshot?: string) => {
    const newState: BaselineState = {
      projectId,
      timestamp: new Date().toISOString(),
      targets,
      snapshot
    };

    localStorage.setItem(`sovereign_baseline_${projectId}`, JSON.stringify(newState));
    setBaseline(newState);
    
    console.log(`[CORTEX] Genesis Baseline updated for project: ${projectId}`);
  };

  /**
   * clearBaseline: Resets the project to an uninitialized state.
   */
  const clearBaseline = () => {
    localStorage.removeItem(`sovereign_baseline_${projectId}`);
    setBaseline(null);
  };

  return {
    baseline,
    updateBaseline,
    clearBaseline,
    isInitialized: !!baseline
  };
}
