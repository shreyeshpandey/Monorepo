import { WorkflowStage } from './WorkflowStateMachine';
import { TacticalMemoryEngine } from './TacticalMemoryEngine';

export interface Candidate {
  id: string; // TID
  domEpoch: number;
  text: string;
  role: string;
  confidenceScore: number;
  zone: string;
}

export class CandidateGenerator {
  public static generate(
    elements: any[], 
    stage: WorkflowStage, 
    domEpoch: number, 
    memory: TacticalMemoryEngine,
    extraBoostKeywords: string[] = []
  ): Candidate[] {
    
    let candidates: Candidate[] = elements.map(el => {
      let score = 1.0;
      
      // Workflow stage constraints
      if (stage === 'authentication') {
        const authRegex = /login|sign in|email|password|submit|continue/i;
        if (authRegex.test(el.text) || authRegex.test(el.sel)) {
           score *= 5;
        } else if (/subjects|chapters|search|filter/i.test(el.text)) {
           score *= 0.01; // Severely punish distractions
        }
      }

      // Phase-level keyword boosts from MissionPlanningOrchestrator
      if (extraBoostKeywords.length > 0) {
        const elText = (el.text || '').toLowerCase();
        const elSel = (el.sel || '').toLowerCase();
        const hasBoostMatch = extraBoostKeywords.some(kw =>
          elText.includes(kw.toLowerCase()) || elSel.includes(kw.toLowerCase())
        );
        if (hasBoostMatch) {
          score *= 3; // Phase-specific semantic prioritization
        }
      }

      // Memory constraints
      if (memory.hasRecentFailure(el.tid)) {
        score *= 0.1;
      }
      if (memory.hasRecentContradiction(el.tid)) {
        score = 0; // Strictly disallow recently contradicted targets
      }

      return {
        id: el.tid,
        domEpoch: domEpoch,
        text: el.text,
        role: el.role,
        zone: score > 2 ? 'primary_workflow' : 'navigation',
        confidenceScore: score
      };
    });

    // Filter out strictly disallowed and sort
    return candidates
      .filter(c => c.confidenceScore > 0.05)
      .sort((a, b) => b.confidenceScore - a.confidenceScore)
      .slice(0, 10); // Provide top 10 candidates
  }
}

