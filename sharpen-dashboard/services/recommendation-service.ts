import { Recommendation, Pattern, Failure } from "../lib/types/run";
import { AIService } from "./ai-service";

/**
 * recommendationService: AI-driven healing and healing advisory mapper.
 */
export const recommendationService = {
  /**
   * Generates actionable healing instructions based on systemic signatures.
   * Now integrates with high-fidelity AIService for deep-dive diagnostics.
   */
  async generateFromFailures(failures: Failure[]): Promise<Recommendation[]> {
    return Promise.all(
      failures.map(async (f) => {
        const analysis = await AIService.analyzeFailure({
          testName: f.testName,
          error: f.error,
          logs: f.logs
        });

        return {
          testName: f.testName,
          issue: analysis.rootCause,
          recommendation: analysis.recommendation,
          priority: analysis.confidence > 0.8 ? 'high' : 'medium'
        };
      })
    );
  },

  /**
   * Legacy pattern-based mapper (Deprecating in favor of direct failure analysis)
   */
  generateRecommendations(patterns: Pattern[]): Recommendation[] {
    return patterns.map(p => {
      const isCritical = p.occurrences > 5;
      return {
        testName: p.testName,
        issue: p.issue,
        recommendation: isCritical 
          ? "Implement semantic role-based waiting with aggressive retry context."
          : "Verify DOM transition timing during hydration.",
        priority: isCritical ? 'high' : 'medium'
      };
    });
  }
};
