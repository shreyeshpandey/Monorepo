/**
 * Durable Workflow Layer (DWP-1.0)
 * =====================================
 * The Persistence and Hydration Orchestrator of the Sovereign Runtime.
 *
 * Manages the full lifecycle of MissionSnapshots, provides integrity-validated
 * restoration, assesses hydration confidence, and enforces retention policies.
 */

import fs from 'fs';
import path from 'path';
import { createHash, randomUUID } from 'crypto';
import { 
  MissionSnapshot, 
  PersistenceAdapter, 
  DWP_VERSION, 
  DurabilityTelemetryEvent, 
  DurabilityTelemetryEventType,
  RetentionPolicy,
  DEFAULT_RETENTION_POLICY,
  RecoveryMode,
  HydrationAssessment
} from './MissionSnapshot';

// ─────────────────────────────────────────────────────────────────────────────
// File Persistence Adapter
// ─────────────────────────────────────────────────────────────────────────────

export class FilePersistenceAdapter implements PersistenceAdapter {
  private baseDir: string;

  constructor(baseDir: string = path.join(process.cwd(), 'data', 'snapshots')) {
    this.baseDir = baseDir;
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  private getPath(id: string): string {
    return path.join(this.baseDir, `${id}.json`);
  }

  async save(snapshot: MissionSnapshot): Promise<string> {
    const filePath = this.getPath(snapshot.snapshotId);
    fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2), 'utf-8');
    return snapshot.snapshotId;
  }

  async load(id: string): Promise<MissionSnapshot | null> {
    const filePath = this.getPath(id);
    if (!fs.existsSync(filePath)) return null;
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw) as MissionSnapshot;
    } catch {
      return null;
    }
  }

  async list(missionId: string): Promise<string[]> {
    const files = fs.readdirSync(this.baseDir);
    const snapshots: string[] = [];
    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      try {
        const raw = fs.readFileSync(path.join(this.baseDir, file), 'utf-8');
        const snap = JSON.parse(raw);
        if (snap.missionId === missionId) snapshots.push(snap.snapshotId);
      } catch {}
    }
    return snapshots;
  }

  async getLatest(missionId: string): Promise<MissionSnapshot | null> {
    const ids = await this.list(missionId);
    if (ids.length === 0) return null;
    
    let latest: MissionSnapshot | null = null;
    for (const id of ids) {
      const snap = await this.load(id);
      if (!snap) continue;
      if (!latest || snap.integrity.createdAt > latest.integrity.createdAt) {
        latest = snap;
      }
    }
    return latest;
  }

  async delete(id: string): Promise<void> {
    const filePath = this.getPath(id);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  async prune(missionId: string, maxSnapshots: number): Promise<number> {
    const ids = await this.list(missionId);
    if (ids.length <= maxSnapshots) return 0;

    const snaps: MissionSnapshot[] = [];
    for (const id of ids) {
      const s = await this.load(id);
      if (s) snaps.push(s);
    }

    snaps.sort((a, b) => b.integrity.createdAt - a.integrity.createdAt);
    const toDelete = snaps.slice(maxSnapshots);
    for (const s of toDelete) {
      await this.delete(s.snapshotId);
    }
    return toDelete.length;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Durable Workflow Orchestrator
// ─────────────────────────────────────────────────────────────────────────────

export class DurableWorkflowOrchestrator {
  private adapter: PersistenceAdapter;
  private retention: RetentionPolicy;
  private lastSnapshotId?: string;

  public onTelemetryEvent?: (event: DurabilityTelemetryEvent) => void;

  constructor(
    adapter: PersistenceAdapter = new FilePersistenceAdapter(),
    retention: RetentionPolicy = DEFAULT_RETENTION_POLICY
  ) {
    this.adapter = adapter;
    this.retention = retention;
  }

  /**
   * Captures a high-fidelity snapshot of the current mission state.
   */
  async checkpoint(input: Omit<MissionSnapshot, 'snapshotId' | 'protocol' | 'integrity' | 'retention' | 'parentSnapshotId'>): Promise<string> {
    const snapshotId = randomUUID();
    
    // Integrity check
    const content = JSON.stringify({
        missionId: input.missionId,
        plan: input.plan,
        memory: input.memory
    });
    const checksum = createHash('sha256').update(content).digest('hex');

    const snapshot: MissionSnapshot = {
      ...input,
      snapshotId,
      parentSnapshotId: this.lastSnapshotId,
      protocol: {
        protocolVersion: DWP_VERSION,
        snapshotType: 'mission_checkpoint'
      },
      integrity: {
        checksum,
        createdAt: Date.now(),
        runtimeVersion: "1.0.0", // Hardcoded for now
        environment: 'development'
      },
      retention: {
        isPermanent: false,
        expiresAt: Date.now() + (this.retention.pruneAfterDays * 24 * 60 * 60 * 1000)
      }
    };

    await this.adapter.save(snapshot);
    this.lastSnapshotId = snapshotId;

    this.emit('checkpoint_persisted', snapshot.missionId, snapshotId, snapshot.checkpointIndex);
    this.emit('snapshot_created', snapshot.missionId, snapshotId, snapshot.checkpointIndex);

    // Enforce retention
    await this.adapter.prune(snapshot.missionId, this.retention.maxSnapshotsPerMission);

    return snapshotId;
  }

  /**
   * Restores a mission state from a snapshot and assesses hydration confidence.
   */
  async restore(snapshotId: string): Promise<{ snapshot: MissionSnapshot, assessment: HydrationAssessment }> {
    this.emit('hydration_started', 'unknown', snapshotId);
    
    const snapshot = await this.adapter.load(snapshotId);
    if (!snapshot) {
      this.emit('snapshot_failed', 'unknown', snapshotId);
      throw new Error(`Failed to load snapshot: ${snapshotId}`);
    }

    // Integrity Validation
    const content = JSON.stringify({
        missionId: snapshot.missionId,
        plan: snapshot.plan,
        memory: snapshot.memory
    });
    const checksum = createHash('sha256').update(content).digest('hex');
    
    if (checksum !== snapshot.integrity.checksum) {
        this.emit('snapshot_failed', snapshot.missionId, snapshotId, snapshot.checkpointIndex, undefined, undefined, "Checksum mismatch! Integrity compromised.");
        throw new Error("Snapshot integrity validation failed.");
    }

    // Initial Assessment (to be refined by engine after browser nav)
    const assessment: HydrationAssessment = {
        hydrationConfidence: 1.0,
        confidenceBand: 'high',
        missingSignals: [],
        restoredSignals: ['plan', 'memory', 'orchestrator_state'],
        recoveryModeRequired: false,
        reasoning: "Initial state restoration successful. Browser hydration pending."
    };

    this.emit('snapshot_restored', snapshot.missionId, snapshotId, snapshot.checkpointIndex);
    this.lastSnapshotId = snapshotId;

    return { snapshot, assessment };
  }

  async getLatestSnapshot(missionId: string): Promise<MissionSnapshot | null> {
    return this.adapter.getLatest(missionId);
  }

  private emit(
    eventType: DurabilityTelemetryEventType, 
    missionId: string, 
    snapshotId?: string, 
    checkpointIndex?: number,
    recoveryMode?: RecoveryMode,
    hydrationConfidence?: number,
    detail?: string
  ): void {
    if (!this.onTelemetryEvent) return;
    this.onTelemetryEvent({
      eventType,
      protocolVersion: DWP_VERSION,
      missionId,
      snapshotId,
      checkpointIndex,
      recoveryMode,
      hydrationConfidence,
      timestamp: Date.now(),
      detail
    });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Singleton export
// ─────────────────────────────────────────────────────────────────────────────

export const durableWorkflowOrchestrator = new DurableWorkflowOrchestrator();
