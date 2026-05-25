import { create } from "zustand";
import { persist } from "zustand/middleware";
import { RunState, TestResult, LogGroup, LogEntry } from "../types/run";

interface RunMeta {
  name: string;
  startedAt: string;
  status: RunState;
}

interface RunStore {
  // Global Metadata (Persisted)
  activeRunId: string | null;
  activeRunState: RunState | null;
  activeRunMeta: RunMeta | null;
  
  // Real-time Execution Data (Transient/Light Persist)
  isRunning: boolean;
  results: TestResult[];
  logs: LogGroup[];
  selectedResultId: string | number | null;
  
  // UI Interaction
  isDrawerOpen: boolean;
  selectedContext: any | null;
  
  // Actions
  setActiveRun: (id: string, state: RunState) => void;
  updateRunMeta: (meta: RunMeta) => void;
  setRunState: (state: RunState) => void;
  setIsRunning: (isRunning: boolean) => void;
  setResults: (results: TestResult[]) => void;
  setLogs: (logs: LogGroup[]) => void;
  appendLog: (testName: string, log: LogEntry) => void;
  clearResults: () => void;
  
  // UI Actions
  selectContext: (context: any) => void;
  closeDrawer: () => void;
  setSelectedResultId: (id: string | number | null) => void;
  resetGlobalRun: () => void;
}

/**
 * Unified Run Store: Manages both the high-level orchestration state 
 * and the low-level execution telemetry.
 */
export const useRunStore = create<RunStore>()(
  persist(
    (set) => ({
      activeRunId: null,
      activeRunState: null,
      activeRunMeta: null,
      isRunning: false,
      results: [],
      logs: [],
      selectedResultId: null,
      isDrawerOpen: false,
      selectedContext: null,

      setActiveRun: (id, state) => set({ 
        activeRunId: id, 
        activeRunState: state 
      }),

      updateRunMeta: (meta) => set({ 
        activeRunMeta: meta,
        activeRunState: meta.status
      }),

      setRunState: (state) => set({
        activeRunState: state
      }),

      setIsRunning: (isRunning) => set({ isRunning }),
      
      setResults: (results) => set({ results }),
      
      setLogs: (logs) => set({ logs }),

      appendLog: (testName, log) =>
        set((state) => {
          const existing = state.logs.find((g) => g.testName === testName);
          const newLogs = existing
            ? state.logs.map((g) =>
                g.testName === testName ? { ...g, logs: [...g.logs, log] } : g
              )
            : [...state.logs, { testName, logs: [log] }];
          return { logs: newLogs };
        }),

      clearResults: () => set({ results: [], logs: [] }),

      selectContext: (context) => set({ 
        selectedContext: context, 
        isDrawerOpen: true 
      }),

      closeDrawer: () => set({ 
        isDrawerOpen: false,
        selectedContext: null 
      }),

      setSelectedResultId: (id) => set({ selectedResultId: id }),

      resetGlobalRun: () => set({ 
        activeRunId: null, 
        activeRunState: "idle",
        activeRunMeta: null,
        results: [],
        logs: [],
        isRunning: false,
        selectedResultId: null,
        isDrawerOpen: false,
        selectedContext: null
      }),
    }),
    {
      name: "testmagic-unified-run-store",
      partialize: (state) => ({ 
        activeRunId: state.activeRunId, 
        activeRunState: state.activeRunState,
        activeRunMeta: state.activeRunMeta,
        results: state.results, // Persist results for cross-nav stability
        selectedResultId: state.selectedResultId
      }),
    }
  )
);
