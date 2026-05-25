/**
 * Durable Workflow Protocol (DWP-1.0)
 * =====================================
 * The Persistence Contract for the Durable Workflow Layer.
 *
 * Defines the MissionSnapshot schema, integrity validation,
 * recovery modes, and lineage tracking required for resumable
 * autonomous execution.
 */

import { MissionPlan, MissionPhaseRuntimeState } from './MissionPlanningOrchestrator';
import { ActionMemory } from './TacticalMemoryEngine';
import { RuntimeState } from './SessionOrchestrator';

// ─────────────────────────────────────────────────────────────────────────────
// Protocol Identity
// ─────────────────────────────────────────────────────────────────────────────

export const DWP_VERSION = "DWP-1.0" as const;

export interface SnapshotProtocol {
  protocolVersion: typeof DWP_VERSION;
  snapshotType: 'mission_checkpoint' | 'manual_pause' | 'auto_recovery';
}

// ─────────────────────────────────────────────────────────────────────────────
// Recovery Modes
// ─────────────────────────────────────────────────────────────────────────────

export type RecoveryMode =
  | 'full_restore'     // URL + Cookies + LS + Memories + MPO Plan
  | 'browser_rebuild' // Start fresh browser at target URL; keep memories
  | 'memory_only'     // Start fresh mission but inject historical tactical memory
  | 'safe_resume'     // Pause on first step post-hydration for verification
  | 'checkpoint_rewind'; // Rollback to start of previous phase

// ─────────────────────────────────────────────────────────────────────────────
// Semantic Recovery Hints
// ─────────────────────────────────────────────────────────────────────────────

export interface SemanticRecoveryHints {
  workflowStage?: string;
  visibleKeywords?: string[];
  semanticZones?: string[];
  lastSuccessfulTarget?: string;
  lastSuccessfulTid?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Hydration Assessment
// ─────────────────────────────────────────────────────────────────────────────

export type ConfidenceBand = 'low' | 'medium' | 'high';

export interface HydrationAssessment {
  hydrationConfidence: number;      // 0.0–1.0
  confidenceBand: ConfidenceBand;
  missingSignals: string[];
  restoredSignals: string[];
  recoveryModeRequired: boolean;
  reasoning: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Mission Snapshot (The Durable Primitive)
// ─────────────────────────────────────────────────────────────────────────────

export interface MissionSnapshot {
  snapshotId: string;
  parentSnapshotId?: string;
  missionId: string;
  checkpointIndex: number;
  
  protocol: SnapshotProtocol;
  
  // High-fidelity state
  plan: MissionPlan;
  memory: ActionMemory[];
  runtimeState: RuntimeState;
  orchestrationState: {
    currentNodeId: string;
    completedNodeIds: string[];
    phaseRuntimeStates: Record<string, MissionPhaseRuntimeState>;
  };
  
  // Browser context
  browserState: {
    url: string;
    cookies: any[];
    localStorage: any;
    viewport?: { width: number; height: number };
  };
  
  // Resumption intelligence
  semanticHints: SemanticRecoveryHints;
  
  // Integrity & Metadata
  integrity: {
    checksum: string;
    createdAt: number;
    runtimeVersion: string;
    environment: 'development' | 'production' | 'ci';
  };
  
  // Lifecycle Management
  retention: {
    expiresAt?: number;
    isPermanent: boolean;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Durability Telemetry Events
// ─────────────────────────────────────────────────────────────────────────────

export type DurabilityTelemetryEventType =
  | 'snapshot_created'
  | 'snapshot_restored'
  | 'snapshot_failed'
  | 'hydration_started'
  | 'hydration_completed'
  | 'hydration_degraded'
  | 'recovery_mode_activated'
  | 'checkpoint_persisted'
  | 'checkpoint_rewound';

export interface DurabilityTelemetryEvent {
  eventType: DurabilityTelemetryEventType;
  protocolVersion: typeof DWP_VERSION;
  snapshotId?: string;
  missionId: string;
  checkpointIndex?: number;
  recoveryMode?: RecoveryMode;
  hydrationConfidence?: number;
  timestamp: number;
  detail?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Persistence Adapter Interface
// ─────────────────────────────────────────────────────────────────────────────

export interface PersistenceAdapter {
  save(snapshot: MissionSnapshot): Promise<string>;
  load(id: string): Promise<MissionSnapshot | null>;
  list(missionId: string): Promise<string[]>;
  getLatest(missionId: string): Promise<MissionSnapshot | null>;
  delete(id: string): Promise<void>;
  prune(missionId: string, maxSnapshots: number): Promise<number>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Retention Policy
// ─────────────────────────────────────────────────────────────────────────────

export interface RetentionPolicy {
  maxSnapshotsPerMission: number;
  compressionEnabled: boolean;
  pruneAfterDays: number;
}

export const DEFAULT_RETENTION_POLICY: RetentionPolicy = {
  maxSnapshotsPerMission: 50,
  compressionEnabled: false,
  pruneAfterDays: 7,
};
