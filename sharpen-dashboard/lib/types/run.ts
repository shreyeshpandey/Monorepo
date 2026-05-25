/**
 * TestMagic Core Types & State Models
 * 
 * Includes the formal RunEvent and Identity models for the 
 * Enterprise-Grade Service layer.
 */

export type RunState =
  | "idle"
  | "executing"
  | "analyzing"
  | "healing"
  | "finalized"
  | "completed"
  | "critical";

export interface Run {
  id: string;
  name: string;
  source: "requirement" | "manual" | "ci";
  createdAt: string;
  state: RunState;
  duration?: string;
  passRate?: number;
  steps: RunStep[];
}

export type RunEvent =
  | "RUN_STARTED"
  | "RUN_PROGRESS"
  | "RUN_ANALYZING"
  | "RUN_COMPLETED"
  | "RUN_CRITICAL";

export interface RunEventPayload {
  runId: string;
  state?: RunState;
  type?: 'log' | 'heartbeat' | 'recovery';
  logType?: 'info' | 'warn' | 'error' | 'success';
  message?: string;
  failureId?: string;
  patternId?: string;
  timestamp?: string;
  recovery?: any;
  results?: any[];
  historyId?: string;
}

/** 
 * UI Reactive Predicates 
 */
export const isActive = (s: RunState) =>
  s === "executing" || s === "analyzing";

export const isActionRequired = (s: RunState) =>
  s === "critical";

export const isStable = (s: RunState) =>
  s === "completed";

// Data Models
export interface RunStep {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'success' | 'failed';
  timestamp?: string;
}

export interface Failure {
  id: string;
  testName: string;
  error: string;
  timestamp: string;
  logs?: string[];
  analysis?: any;
  bug?: {
    id: string;
    key: string;
    status: string;
  };
  videoUrl?: string;
  screenshotUrl?: string;
  traceUrl?: string;
}

export interface Pattern {
  id: string;
  testName: string;
  issue: string;
  occurrences: number;
  recommendation?: string;
}

export interface Recommendation {
  testName: string;
  issue: string;
  recommendation: string;
  priority: 'high' | 'medium' | 'low';
}

export type LogEntry = {
  type: 'info' | 'step' | 'success' | 'error' | 'start' | 'intel';
  message: string;
  timestamp: string;
};

export type TestResult = {
  id: string | number;
  name: string;
  status: 'passed' | 'failed' | 'recovered';
  duration: string;
  error?: string;
  isFlaky?: boolean;
  healingAttempted?: boolean;
  healingSuccess?: boolean;
  logs?: LogEntry[];
  aiAnalysis?: {
    issue: string;
    suggestion: string;
  };
};

export type LogGroup = {
  testName: string;
  logs: LogEntry[];
};
