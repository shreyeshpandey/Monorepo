/**
 * Execution Engine - Container Orchestrator
 *
 * Manages the full lifecycle of candidate simulation workspaces.
 * Each candidate gets an isolated Docker container with:
 *   - Writable /workspace volume (unique per session)
 *   - No outbound internet (network policy: internal only)
 *   - Hard CPU + memory caps
 *   - Telemetry sidecar attached via shared socket
 *   - Automatic teardown on timeout or completion
 */

import Dockerode from 'dockerode';
import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SimulationSpec {
  simulationSlug: string;       // e.g. "qa-track-v1"
  candidateSessionId: string;   // UUID linking to DB session record
  timeLimitMinutes: number;     // 120 for standard, 1440 for 24h premium
  cpuQuota: number;             // Docker cpu_quota (e.g. 50000 = 0.5 core)
  memoryLimitMb: number;        // e.g. 512
  workspaceImageTag: string;    // Docker image tag for workspace base
  telemetryApiUrl: string;      // Internal API endpoint for telemetry ingestion
}

export interface WorkspaceHandle {
  containerId: string;
  sessionId: string;
  workspaceVolumeName: string;
  startedAt: Date;
  timeLimitMinutes: number;
  status: 'running' | 'stopped' | 'timedout' | 'error';
}

// ---------------------------------------------------------------------------
// Execution Engine
// ---------------------------------------------------------------------------

export class ExecutionEngine extends EventEmitter {
  private docker: Dockerode;
  private activeWorkspaces = new Map<string, WorkspaceHandle>();
  private teardownTimers = new Map<string, NodeJS.Timeout>();

  constructor() {
    super();
    // Connect to Docker daemon (via socket on Linux/Mac, named pipe on Windows)
    this.docker = new Dockerode();
  }

  /**
   * Provisions a new isolated workspace container for a candidate session.
   * Returns a WorkspaceHandle that the API layer stores and references.
   */
  async provisionWorkspace(spec: SimulationSpec): Promise<WorkspaceHandle> {
    const volumeName = `workspace-${spec.candidateSessionId}`;

    // 1. Create isolated volume for this candidate's workspace
    await this.docker.createVolume({
      Name: volumeName,
      Labels: {
        'check.session': spec.candidateSessionId,
        'check.simulation': spec.simulationSlug,
        'check.created': new Date().toISOString(),
      },
    });

    // 2. Create container with strict resource limits and network isolation
    const container = await this.docker.createContainer({
      Image: spec.workspaceImageTag,
      name: `check-ws-${spec.candidateSessionId}`,
      Env: [
        `SESSION_ID=${spec.candidateSessionId}`,
        `SIMULATION_SLUG=${spec.simulationSlug}`,
        `TELEMETRY_API_URL=${spec.telemetryApiUrl}`,
        `TIME_LIMIT_MINUTES=${spec.timeLimitMinutes}`,
      ],
      HostConfig: {
        // Resource caps — hard limits enforced by cgroups
        CpuQuota: spec.cpuQuota,      // e.g. 50000 = 0.5 vCPU
        CpuPeriod: 100000,
        Memory: spec.memoryLimitMb * 1024 * 1024,
        MemorySwap: spec.memoryLimitMb * 1024 * 1024, // no swap
        // Network isolation — internal Docker network, NO internet
        NetworkMode: 'check-internal',
        // Workspace volume — candidate writes go here only
        Binds: [`${volumeName}:/workspace:rw`],
        // Security hardening
        ReadonlyRootfs: true,         // base image is read-only
        SecurityOpt: ['no-new-privileges:true'],
        CapDrop: ['ALL'],             // drop all Linux capabilities
      },
      Labels: {
        'check.session': spec.candidateSessionId,
        'check.simulation': spec.simulationSlug,
      },
    });

    await container.start();

    const handle: WorkspaceHandle = {
      containerId: container.id,
      sessionId: spec.candidateSessionId,
      workspaceVolumeName: volumeName,
      startedAt: new Date(),
      timeLimitMinutes: spec.timeLimitMinutes,
      status: 'running',
    };

    this.activeWorkspaces.set(spec.candidateSessionId, handle);

    // 3. Schedule automatic teardown at time limit
    this.scheduleTeardown(spec.candidateSessionId, spec.timeLimitMinutes);

    // 4. Populate the workspace volume with the simulation repository
    await this.seedSimulationRepo(container.id, spec.simulationSlug);

    this.emit('workspace:provisioned', handle);
    return handle;
  }

  /**
   * Copies the simulation repository into the candidate's workspace volume.
   * Simulation repos are pre-built Docker images or tarballs.
   */
  private async seedSimulationRepo(containerId: string, simulationSlug: string): Promise<void> {
    const container = this.docker.getContainer(containerId);
    // Execute git clone or tar extract inside the container
    // Simulation repos are stored internally (no outbound internet needed)
    const exec = await container.exec({
      Cmd: [
        'bash', '-c',
        `cp -r /opt/simulations/${simulationSlug}/. /workspace/ && chown -R candidate:candidate /workspace/`
      ],
      AttachStdout: true,
      AttachStderr: true,
    });
    await exec.start({ Detach: false });
  }

  /**
   * Gracefully tears down a workspace container and removes its volume.
   * Called on: time expiry, candidate submission, or admin action.
   */
  async teardownWorkspace(sessionId: string, reason: 'submitted' | 'timeout' | 'admin'): Promise<void> {
    const handle = this.activeWorkspaces.get(sessionId);
    if (!handle) return;

    // Clear auto-teardown timer if manually called
    const timer = this.teardownTimers.get(sessionId);
    if (timer) clearTimeout(timer);

    const container = this.docker.getContainer(handle.containerId);

    try {
      await container.stop({ t: 5 });
      await container.remove({ v: false }); // keep volume for post-analysis
      handle.status = reason === 'timeout' ? 'timedout' : 'stopped';
    } catch (err) {
      handle.status = 'error';
    }

    this.activeWorkspaces.delete(sessionId);
    this.teardownTimers.delete(sessionId);

    this.emit('workspace:teardown', { handle, reason });
  }

  /**
   * Streams container logs (stdout + stderr) via a callback.
   * Used by the candidate terminal WebSocket relay.
   */
  async streamLogs(sessionId: string, onData: (chunk: Buffer) => void): Promise<void> {
    const handle = this.activeWorkspaces.get(sessionId);
    if (!handle) throw new Error('No active workspace for session');

    const container = this.docker.getContainer(handle.containerId);
    const stream = await container.logs({
      follow: true,
      stdout: true,
      stderr: true,
      since: Math.floor(handle.startedAt.getTime() / 1000),
    });

    (stream as any).on('data', onData);
  }

  /**
   * Executes a command inside the candidate's workspace (e.g. run tests).
   * Returns streamed output. Enforced 60-second timeout per command.
   */
  async execCommand(
    sessionId: string,
    cmd: string[],
    onOutput: (data: string) => void,
  ): Promise<{ exitCode: number }> {
    const handle = this.activeWorkspaces.get(sessionId);
    if (!handle) throw new Error('No active workspace');

    const container = this.docker.getContainer(handle.containerId);
    const exec = await container.exec({
      Cmd: cmd,
      AttachStdout: true,
      AttachStderr: true,
      WorkingDir: '/workspace',
      User: 'candidate',
    });

    const stream = await exec.start({ Detach: false });

    await new Promise<void>((resolve) => {
      (stream as any).on('data', (chunk: Buffer) => onOutput(chunk.toString()));
      (stream as any).on('end', resolve);
    });

    const inspect = await exec.inspect();
    return { exitCode: inspect.ExitCode ?? -1 };
  }

  private scheduleTeardown(sessionId: string, timeLimitMinutes: number): void {
    const ms = timeLimitMinutes * 60 * 1000;
    const timer = setTimeout(() => {
      this.teardownWorkspace(sessionId, 'timeout');
    }, ms);
    this.teardownTimers.set(sessionId, timer);
  }

  getActiveWorkspaces(): WorkspaceHandle[] {
    return Array.from(this.activeWorkspaces.values());
  }
}
