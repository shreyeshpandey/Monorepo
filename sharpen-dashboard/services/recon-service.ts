import { getExecutionById } from "@/lib/history/historyService";

export interface DriftDelta {
  testName: string;
  previousStatus: string;
  currentStatus: string;
  behavior: "stable" | "regression" | "improvement" | "flaky";
  deltaMessage: string;
}

/**
 * ReconService: The Drift Intelligence Engine.
 * 
 * Compares two execution journeys to identify behavioral deltas and regressions.
 */
export const reconService = {
  /**
   * Reconciles two runs and identifies behavioral drift.
   */
  async compareRuns(runIdA: string, runIdB: string): Promise<DriftDelta[]> {
    const runA = getExecutionById(runIdA);
    const runB = getExecutionById(runIdB);

    const resultsA = (runA as any)?.results || [];
    const resultsB = (runB as any)?.results || [];

    const mapA = new Map(resultsA.map((r: any) => [r.testName || r.name || r.id || 'Unknown', r]));
    const deltas: DriftDelta[] = [];

    resultsB.forEach((resB: any) => {
      const testNameB = resB.testName || resB.name || resB.id || 'Unknown';
      const resA = mapA.get(testNameB) as any;
      
      if (!resA) {
        // New test introduced in Run B
        return;
      }

      if (resA.status === resB.status) {
        deltas.push({
          testName: testNameB,
          previousStatus: resA.status,
          currentStatus: resB.status,
          behavior: "stable",
          deltaMessage: `Consistent behavior maintained across both horizons.`
        });
      } else if (resA.status === 'passed' && resB.status === 'failed') {
        deltas.push({
          testName: testNameB,
          previousStatus: resA.status,
          currentStatus: resB.status,
          behavior: "regression",
          deltaMessage: `CRITICAL: Regression detected. Behavior drifted from stable to non-deterministic.`
        });
      } else if (resA.status === 'failed' && resB.status === 'passed') {
        deltas.push({
          testName: testNameB,
          previousStatus: resA.status,
          currentStatus: resB.status,
          behavior: "improvement",
          deltaMessage: `SUCCESS: Behavioral hardening verified. Failed state reconciled to passing.`
        });
      } else {
        deltas.push({
          testName: testNameB,
          previousStatus: resA.status,
          currentStatus: resB.status,
          behavior: "flaky",
          deltaMessage: `Detected non-linear state transition. High probability of flakiness.`
        });
      }
    });

    return deltas;
  }
};
