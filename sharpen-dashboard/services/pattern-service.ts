import { Pattern, Failure } from "../lib/types/run";

/**
 * patternService: Logic for statistical failure grouping and trend synthesis.
 */
export const patternService = {
  /**
   * Identifies systemic failure signatures across execution results.
   * Compares failures to identify the same issue appearing in multiple tests.
   */
  analyzePatterns(failures: Failure[]): Pattern[] {
    const patternMap = new Map<string, Pattern>();

    failures.forEach(f => {
      // Group by normalized error string to find common patterns
      const signature = f.error.split(':')[0] || f.error;
      const existing = patternMap.get(signature);

      if (existing) {
        existing.occurrences++;
      } else {
        patternMap.set(signature, {
          id: `P-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
          testName: f.testName.split(' ')[0], // Grouping context
          issue: signature,
          occurrences: 1
        });
      }
    });

    return Array.from(patternMap.values())
      .sort((a, b) => b.occurrences - a.occurrences);
  }
};
