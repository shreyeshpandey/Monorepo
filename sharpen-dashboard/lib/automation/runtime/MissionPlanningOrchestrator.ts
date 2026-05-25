/**
 * Mission Planning Orchestrator (MPO-2.0)
 * =========================================
 * The Strategic Graph Execution Layer of the Sovereign Runtime.
 *
 * Evolves the orchestrator from linear phase sequences to Directed Acyclic Graph (DAG)
 * semantics. Enables signal-based branching, adaptive recovery routing, and
 * deterministic graph traversal.
 */

import { WorkflowStage } from './WorkflowStateMachine';

export const MPO_VERSION = "MPO-2.0" as const;

// ─────────────────────────────────────────────────────────────────────────────
// MPO-2.0: Graph Execution Primitives
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Standardized Runtime Signals (BFP-1.0 / DWP-2.0 Ready)
 */
export type Signal =
  | "SUCCESS"
  | "FAILURE"
  | "MFA_REQUIRED"
  | "NAVIGATION_TIMEOUT"
  | "LOW_CONFIDENCE"
  | "ELEMENT_MISSING"
  | "VALIDATION_FAILED"
  | "MISSION_COMPLETE";

export type PhaseType =
  | 'authentication'
  | 'navigation'
  | 'interaction'
  | 'validation'
  | 'completion'
  | 'recovery';

/**
 * TransitionEdge: The connective tissue of the execution graph.
 */
export interface TransitionEdge {
  fromNodeId: string;
  toNodeId: string;
  triggerSignal: Signal | string; // Support custom signals
  priority: number; // For branch resolution (higher is better)
  metadata?: Record<string, any>;
}

/**
 * ExecutionNode: An atomic unit of the mission graph.
 */
export interface ExecutionNode {
  phaseId: string;
  label: string;
  phaseType: PhaseType;
  targetStage: WorkflowStage;
  requirement: string;
  stepBudget: number;
  expectedOutcome: string;
  extraBoostKeywords?: string[];
}

// Backward compatibility alias
export type MissionPhase = ExecutionNode;

export interface MissionPlan {
  planId: string;
  requirement: string;
  nodes: ExecutionNode[]; // Registry of available nodes
  edges: TransitionEdge[]; // Graph topology
  entryNodeId: string; // Graph start point
  phases: MissionPhase[]; // DEPRECATED: Keeping for legacy compatibility
}

export interface MissionPhaseRuntimeState {
  phaseId: string;
  stepsConsumed: number;
  retryCount: number;
  phaseConfidence: number;
  startedAt: number;
}

export interface MissionCheckpoint {
  missionId: string;
  currentNodeId: string;
  completedNodeIds: string[];
  phaseRuntimeStates: Record<string, MissionPhaseRuntimeState>;
}

export interface OrchestrationEvent {
  eventType: "phase_started" | "phase_completed" | "phase_failed" | "phase_retrying" | "step_recorded" | "graph_traversed";
  nodeId: string;
  nodeLabel: string;
  totalNodes: number;
  stepsConsumed: number;
  stepBudget: number;
  phaseConfidence: number;
  signal?: string;
  detail?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Mission Planning Orchestrator
// ─────────────────────────────────────────────────────────────────────────────

export class MissionPlanningOrchestrator {
  private plan: MissionPlan;
  private currentNodeId: string;
  private completedNodeIds: Set<string> = new Set();
  private phaseStates: Map<string, MissionPhaseRuntimeState> = new Map();
  private traversalLineage: string[] = [];

  public onOrchestrationEvent?: (event: OrchestrationEvent) => void;

  constructor(plan: MissionPlan) {
    this.plan = plan;
    this.currentNodeId = plan.entryNodeId;
    
    // Initialize runtime state for all nodes
    for (const node of plan.nodes) {
      this.phaseStates.set(node.phaseId, {
        phaseId: node.phaseId,
        stepsConsumed: 0,
        retryCount: 0,
        phaseConfidence: 1.0,
        startedAt: 0,
      });
    }
  }

  /**
   * DWP-1.0: Hydrates the orchestrator from a persisted plan state.
   */
  public hydrate(plan: MissionPlan, currentNodeId: string, completedNodeIds: string[], phaseStates: Record<string, MissionPhaseRuntimeState>) {
    this.plan = plan;
    this.currentNodeId = currentNodeId;
    this.completedNodeIds = new Set(completedNodeIds);
    this.phaseStates = new Map(Object.entries(phaseStates));
  }

  public getPlan(): MissionPlan {
    return this.plan;
  }

  /**
   * MPO-2.0: Signal-based Graph Traversal
   * =====================================
   * Moves the orchestrator to the next node in the graph based on a runtime signal.
   */
  public traverse(signal: Signal | string): ExecutionNode | null {
    const currentId = this.currentNodeId;
    const candidates = this.plan.edges.filter(
        edge => edge.fromNodeId === currentId && edge.triggerSignal === signal
    );

    if (candidates.length === 0) {
        console.warn(`[MPO-2.0] No edges found for signal: ${signal} from node: ${currentId}`);
        return null;
    }

    const nextEdge = this.resolveBranch(candidates);
    const nextNode = this.plan.nodes.find(n => n.phaseId === nextEdge.toNodeId);

    if (!nextNode) {
        throw new Error(`[MPO-2.0] Integrity Fault: Edge points to non-existent node: ${nextEdge.toNodeId}`);
    }

    // Commit transition
    this.completedNodeIds.add(currentId);
    this.traversalLineage.push(currentId);
    this.currentNodeId = nextNode.phaseId;

    this.onOrchestrationEvent?.({
        eventType: "graph_traversed",
        nodeId: nextNode.phaseId,
        nodeLabel: nextNode.label,
        totalNodes: this.plan.nodes.length,
        stepsConsumed: 0,
        stepBudget: nextNode.stepBudget,
        phaseConfidence: 1.0,
        signal: signal,
        detail: `Traversed from ${currentId} via signal ${signal}`
    });

    return nextNode;
  }

  /**
   * MPO-2.0: Branch Resolution Logic
   * =====================================
   * Deterministically selects the optimal edge when multiple candidates match a signal.
   */
  private resolveBranch(candidates: TransitionEdge[]): TransitionEdge {
    if (candidates.length === 1) return candidates[0];

    // Priority-based resolution
    return candidates.sort((a, b) => b.priority - a.priority)[0];
  }

  public getCurrentNode(): ExecutionNode {
    const node = this.plan.nodes.find(n => n.phaseId === this.currentNodeId);
    if (!node) throw new Error("MPO-2.0: Corrupt runtime state. Current node missing.");
    return node;
  }

  /**
   * Legacy wrapper for linear flows.
   */
  public advanceToNextPhase(): ExecutionNode | null {
    return this.traverse("SUCCESS");
  }

  public getCurrentPhase(): MissionPhase {
    return this.getCurrentNode();
  }

  public recordStep(isSuccess: boolean) {
    const currentId = this.currentNodeId;
    const state = this.phaseStates.get(currentId);
    if (!state) return;

    state.stepsConsumed++;
    if (!isSuccess) {
      state.retryCount++;
      state.phaseConfidence *= 0.8; // Exponential confidence decay
    }

    this.onOrchestrationEvent?.({
      eventType: "step_recorded",
      nodeId: currentId,
      nodeLabel: this.getCurrentNode().label,
      totalNodes: this.plan.nodes.length,
      stepsConsumed: state.stepsConsumed,
      stepBudget: this.getCurrentNode().stepBudget,
      phaseConfidence: state.phaseConfidence,
    });
  }

  public isPhaseComplete(): boolean {
    const node = this.getCurrentNode();
    const state = this.phaseStates.get(this.currentNodeId);
    return !!(state && state.stepsConsumed >= node.stepBudget);
  }

  public getPlanSummary() {
    return {
      planId: this.plan.planId,
      totalPhases: this.plan.nodes.length,
      totalBudget: this.plan.nodes.reduce((acc, n) => acc + n.stepBudget, 0),
    };
  }

  public getPhaseConfidence(): number {
    return this.phaseStates.get(this.currentNodeId)?.phaseConfidence ?? 1.0;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Static Factory — Deterministic Plan Decomposition
  // ───────────────────────────────────────────────────────────────────────────

  public static plan(requirement: string, missionId: string): MissionPlan {
    const planId = missionId;

    // Phase 1: Authentication / Entry
    const authNode: ExecutionNode = {
      phaseId: "NODE_AUTH",
      label: "Authentication & Entry",
      phaseType: "authentication",
      targetStage: "authentication",
      requirement: "Establish session and bypass gated entry",
      stepBudget: 15,
      expectedOutcome: "Application dashboard is visible",
      extraBoostKeywords: ["login", "sign in", "email", "password", "continue", "google", "apple", "submit"]
    };

    // Phase 2: Core Navigation / Content
    const contentNode: ExecutionNode = {
      phaseId: "NODE_CONTENT",
      label: "Mission Payload Execution",
      phaseType: "navigation",
      targetStage: "navigation",
      requirement: requirement,
      stepBudget: 30,
      expectedOutcome: "Requirement targets are reached",
      extraBoostKeywords: ["search", "filter", "subjects", "chapters", "titles", "dashboard", "library"]
    };

    // Phase 3: Verification / Completion
    const completionNode: ExecutionNode = {
      phaseId: "NODE_COMPLETE",
      label: "Outcome Verification",
      phaseType: "validation",
      targetStage: "validation",
      requirement: "Verify the requirement is fully satisfied",
      stepBudget: 10,
      expectedOutcome: "Success confirmed",
      extraBoostKeywords: ["success", "done", "complete", "verified", "close", "logout"]
    };

    // Phase 4: Recovery / Exception Handling
    const recoveryNode: ExecutionNode = {
        phaseId: "NODE_RECOVERY",
        label: "Adaptive Exception Recovery",
        phaseType: "recovery",
        targetStage: "recovery",
        requirement: "Recover from unexpected UI states or blocks",
        stepBudget: 20,
        expectedOutcome: "Mission re-stabilized or gracefully aborted",
    };

    const nodes = [authNode, contentNode, completionNode, recoveryNode];

    // MPO-2.0 Graph Topology
    const edges: TransitionEdge[] = [
        // Standard Linear Path
        { fromNodeId: "NODE_AUTH", toNodeId: "NODE_CONTENT", triggerSignal: "SUCCESS", priority: 1 },
        { fromNodeId: "NODE_CONTENT", toNodeId: "NODE_COMPLETE", triggerSignal: "SUCCESS", priority: 1 },
        { fromNodeId: "NODE_COMPLETE", toNodeId: "NODE_COMPLETE", triggerSignal: "SUCCESS", priority: 1 },
        
        // Adaptive Recovery Paths
        { fromNodeId: "NODE_AUTH", toNodeId: "NODE_RECOVERY", triggerSignal: "FAILURE", priority: 1 },
        { fromNodeId: "NODE_AUTH", toNodeId: "NODE_RECOVERY", triggerSignal: "MFA_REQUIRED", priority: 2 },
        { fromNodeId: "NODE_CONTENT", toNodeId: "NODE_RECOVERY", triggerSignal: "FAILURE", priority: 1 },
        { fromNodeId: "NODE_CONTENT", toNodeId: "NODE_RECOVERY", triggerSignal: "ELEMENT_MISSING", priority: 2 },

        // Return from Recovery
        { fromNodeId: "NODE_RECOVERY", toNodeId: "NODE_AUTH", triggerSignal: "SUCCESS", priority: 1 },
        { fromNodeId: "NODE_RECOVERY", toNodeId: "NODE_CONTENT", triggerSignal: "SUCCESS", priority: 2 }
    ];

    return {
      planId,
      requirement,
      nodes,
      edges,
      entryNodeId: "NODE_AUTH",
      phases: nodes // Legacy support
    };
  }
}
