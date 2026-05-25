import { WorkflowStage } from './WorkflowStateMachine';

export type FailureType =
  | 'protocol_violation'
  | 'semantic_contradiction'
  | 'execution_failure'
  | 'hydration_instability'
  | 'state_oscillation'
  | 'workflow_conflict';

export interface ActionMemory {
  actionId: string;
  timestamp: number;
  missionStage: WorkflowStage;
  actionType: string;
  targetTid: string;
  targetText: string;
  outcome: 'success' | 'partial_success' | 'failed' | 'blocked' | 'contradiction' | 'pending';
  resultingStateHash: string | null;
}

export class TacticalMemoryEngine {
  private memories: ActionMemory[] = [];

  public recordAction(memory: ActionMemory) {
    this.memories.push(memory);
  }

  /**
   * DWP-1.0: Hydrates the memory engine from persisted historical memories.
   */
  public hydrate(memories: ActionMemory[]) {
    this.memories = memories;
  }

  public updateOutcome(actionId: string, outcome: ActionMemory['outcome'], resultingHash: string) {
    const memory = this.memories.find(m => m.actionId === actionId);
    if (memory) {
      memory.outcome = outcome;
      memory.resultingStateHash = resultingHash;
    }
  }

  public getMemories(): ActionMemory[] {
    return this.memories;
  }

  public hasRecentContradiction(tid: string): boolean {
    const recent = this.memories.slice(-3); // Look at last 3 actions
    return recent.some(m => m.targetTid === tid && m.outcome === 'contradiction');
  }

  public hasRecentFailure(tid: string): boolean {
    const recent = this.memories.slice(-5);
    return recent.filter(m => m.targetTid === tid && (m.outcome === 'failed' || m.outcome === 'blocked')).length >= 2;
  }
  
  public isOscillating(currentStateHash: string): boolean {
     // Check if we were in this exact state 2 steps ago (A -> B -> A)
     if (this.memories.length >= 2) {
         const pastState = this.memories[this.memories.length - 2].resultingStateHash;
         if (pastState === currentStateHash) return true;
     }
     return false;
  }
}
