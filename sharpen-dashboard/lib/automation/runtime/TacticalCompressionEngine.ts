import { Candidate } from './CandidateGenerator';

export class TacticalCompressionEngine {
  public static compress(candidates: Candidate[]): string {
    if (candidates.length === 0) return "No viable candidates found for this workflow stage.";

    let output = "MISSION-SCOPED TACTICAL VIEW:\n";
    
    const zones = new Map<string, Candidate[]>();
    candidates.forEach(c => {
       if (!zones.has(c.zone)) zones.set(c.zone, []);
       zones.get(c.zone)!.push(c);
    });

    zones.forEach((cands, zone) => {
       output += `\n[ZONE: ${(zone || 'unknown').toUpperCase()}]\n`;
       cands.forEach(c => {
          output += `  - [${c.id}] ${(c.role || 'element').toUpperCase()}: "${c.text}" (Confidence: ${c.confidenceScore.toFixed(2)})\n`;
       });
    });

    return output;
  }
}
