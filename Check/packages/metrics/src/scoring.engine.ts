/**
 * Weighted Scoring Engine
 *
 * Translates deterministic metric results into a final weighted composite score.
 * Role-specific weight configurations drive the calculation.
 *
 * CRITICAL constraints:
 *  - LLM must NEVER contribute a numeric value to any score component
 *  - The same inputs must always produce the same score (determinism)
 *  - All weight configs are versioned and stored alongside the score for audit
 */

import type { QaMetricsResult } from './qa-metrics.engine';

// ---------------------------------------------------------------------------
// Weight Configuration Types (per-role, versioned)
// ---------------------------------------------------------------------------

export interface WeightConfig {
    version: string;
    roleType: string;
    components: WeightComponent[];
}

export interface WeightComponent {
    key: string;
    label: string;
    weight: number;  // 0-1, all components must sum to 1.0
}

export interface ScoredComponent {
    key: string;
    label: string;
    rawScore: number;          // 0-100 deterministic score
    weight: number;
    weightedContribution: number; // rawScore * weight
}

export interface ScoringResult {
    totalScore: number;        // 0-100 weighted composite
    components: ScoredComponent[];
    recommendation: 'strong_hire' | 'hire' | 'no_hire' | 'insufficient_signal';
    weightConfigVersion: string;
    computedAt: Date;
}

// ---------------------------------------------------------------------------
// QA Weight Configuration (Phase 1)
// ---------------------------------------------------------------------------

export const QA_WEIGHT_CONFIG_V1: WeightConfig = {
    version: 'qa-v1.0',
    roleType: 'qa',
    components: [
        { key: 'debugging_depth', label: 'Debugging Depth', weight: 0.30 },
        { key: 'assertion_quality', label: 'Assertion Quality', weight: 0.20 },
        { key: 'stability_engineering', label: 'Stability Engineering', weight: 0.15 },
        { key: 'test_architecture', label: 'Test Architecture', weight: 0.15 },
        { key: 'ci_awareness', label: 'CI Awareness', weight: 0.10 },
        { key: 'performance_awareness', label: 'Performance Awareness', weight: 0.10 },
    ],
};

// ---------------------------------------------------------------------------
// Scoring Engine
// ---------------------------------------------------------------------------

export class WeightedScoringEngine {
    /**
     * Computes the final weighted score for a QA candidate.
     * Input: deterministic QA metrics.
     * Output: reproducible ScoringResult with full audit trail.
     */
    computeQaScore(metrics: QaMetricsResult): ScoringResult {
        const config = QA_WEIGHT_CONFIG_V1;

        const rawScores: Record<string, number> = {
            debugging_depth: this.computeDebuggingDepth(metrics),
            assertion_quality: metrics.assertionDepthScore,
            stability_engineering: metrics.stabilityIndex,
            test_architecture: this.computeTestArchitecture(metrics),
            ci_awareness: this.computeCiAwareness(metrics),
            performance_awareness: this.computePerformanceAwareness(metrics),
        };

        // Validate weights sum to 1.0 (guard against config errors)
        const weightSum = config.components.reduce((s, c) => s + c.weight, 0);
        if (Math.abs(weightSum - 1.0) > 0.001) {
            throw new Error(`Invalid weight config: weights sum to ${weightSum}, expected 1.0`);
        }

        const components: ScoredComponent[] = config.components.map((c) => ({
            key: c.key,
            label: c.label,
            rawScore: Math.min(100, Math.max(0, rawScores[c.key] ?? 0)),
            weight: c.weight,
            weightedContribution: (rawScores[c.key] ?? 0) * c.weight,
        }));

        const totalScore = Math.min(100, components.reduce((sum, c) => sum + c.weightedContribution, 0));

        return {
            totalScore: Math.round(totalScore * 10) / 10,  // 1 decimal place
            components,
            recommendation: this.deriveRecommendation(totalScore, metrics),
            weightConfigVersion: config.version,
            computedAt: new Date(),
        };
    }

    // ---------------------------------------------------------------------------
    // Component Score Calculators
    // ---------------------------------------------------------------------------

    private computeDebuggingDepth(metrics: QaMetricsResult): number {
        // How much of the problem did they actually find and fix?
        // Flakiness improvement is the primary signal here
        const flakinessComponent = metrics.flakinessImprovementDelta * 0.5;
        // Did they use the terminal effectively? Terminal activity signals actual debugging
        const terminalComponent = Math.min(40, metrics.terminalDebuggingRatio * 40 * 1.5);
        // Integration break/restore shows they understand system coupling
        const integrationComponent = Math.min(10, metrics.integrationBreaks > 0 && metrics.integrationBreaks === metrics.integrationRestores
            ? 10  // Fixed what they broke — good
            : 0);

        return Math.min(100, flakinessComponent + terminalComponent + integrationComponent);
    }

    private computeTestArchitecture(metrics: QaMetricsResult): number {
        // Negative cases — critical QA signal
        const negativeScore = metrics.negativeCaseCoverage * 0.5;
        // Diff complexity — did they touch multiple test files (breadth)?
        const complexityScore = metrics.diffComplexityScore * 0.3;
        // Penalty for retry loops — reflects poor systematic debugging
        const retryPenalty = Math.min(30, metrics.retryLoopCount * 10);

        return Math.max(0, Math.min(100, negativeScore + complexityScore - retryPenalty));
    }

    private computeCiAwareness(metrics: QaMetricsResult): number {
        // Proxy: did they iteratively run tests (CI mindset) vs just editing and hoping?
        // Healthy pattern: test-fail → fix → test-pass (3+ iterations)
        const iterativeRuns = Math.min(100, metrics.testRunAttempts * 12);
        // Penalty for retry loops without fix (anti-pattern)
        const retryPenalty = metrics.retryLoopCount * 20;
        return Math.max(0, Math.min(100, iterativeRuns - retryPenalty));
    }

    private computePerformanceAwareness(metrics: QaMetricsResult): number {
        // Lightweight signal for Phase 1 — based on stability and test duration awareness
        // In Phase 2, we'd hook actual Lighthouse scores or k6 results here
        return metrics.stabilityIndex * 0.8;
    }

    // ---------------------------------------------------------------------------
    // Hiring Recommendation (threshold-based, deterministic)
    // ---------------------------------------------------------------------------

    private deriveRecommendation(
        totalScore: number,
        metrics: QaMetricsResult,
    ): ScoringResult['recommendation'] {
        // Insufficient signal: barely engaged with the simulation
        if (metrics.testRunAttempts < 2 || metrics.fileModificationCount < 3) {
            return 'insufficient_signal';
        }

        if (totalScore >= 75) return 'strong_hire';
        if (totalScore >= 55) return 'hire';
        return 'no_hire';
    }

    // Expose for testing
    get fileModificationCount() { return 0; }
}
