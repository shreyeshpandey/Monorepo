/**
 * Deterministic Metrics Engine - QA Role
 *
 * Computes all QA-specific metrics from raw telemetry events.
 * CRITICAL: No LLM involvement. All outputs are deterministic and reproducible.
 *
 * Given the same telemetry event stream, this engine MUST produce
 * identical output every time. This is the integrity foundation of scoring.
 */

import type {
    TelemetryEvent,
    TelemetrySessionSummary,
    TestRunCompletedPayload,
    FileModifiedPayload,
    TerminalCommandPayload,
    PhaseTimings,
} from '@check/telemetry';

// ---------------------------------------------------------------------------
// Output Types
// ---------------------------------------------------------------------------

export interface QaMetricsResult {
    // Test stability & flakiness
    flakinessImprovementDelta: number;    // 0-100: % reduction in failures
    initialFailureCount: number;
    finalFailureCount: number;
    testRunAttempts: number;
    flakyTestsDetected: number;           // runs with non-deterministic outcomes

    // Assertion quality
    assertionDepthScore: number;           // 0-100 weighted score
    assertionCountInitial: number;
    assertionCountFinal: number;
    assertionDensityPerFile: Record<string, number>;

    // Negative case coverage
    negativeCaseCoverage: number;          // 0-100
    negativeCasesAdded: number;

    // Stability engineering
    stabilityIndex: number;                // composite 0-100
    retryLoopCount: number;                // consecutive failed re-runs (bad signal)
    integrationBreaks: number;

    // Behavioral signals
    phaseTimings: PhaseTimings;
    terminalDebuggingRatio: number;        // 0-1: time in terminal vs total
    diffComplexityScore: number;           // 0-100
    fileModificationCount: number;
}

// ---------------------------------------------------------------------------
// Metrics Engine
// ---------------------------------------------------------------------------

export class QaMetricsEngine {
    /**
     * Computes all QA metrics from the ordered telemetry event stream.
     * Input: raw events sorted by sequence_number ascending.
     * Output: deterministic QaMetricsResult.
     */
    compute(events: TelemetryEvent[], sessionSummary: TelemetrySessionSummary): QaMetricsResult {
        const testRuns = this.extractTestRuns(events);
        const fileModifications = this.extractFileModifications(events);
        const terminalCommands = this.extractTerminalCommands(events);

        return {
            ...this.computeTestStability(testRuns),
            ...this.computeAssertionQuality(events, fileModifications),
            ...this.computeNegativeCoverage(fileModifications),
            ...this.computeStabilityIndex(testRuns),
            retryLoopCount: this.computeRetryLoops(testRuns),
            integrationBreaks: sessionSummary.integrationBreakageEvents,
            phaseTimings: sessionSummary.timePerPhaseMs,
            terminalDebuggingRatio: this.computeTerminalRatio(sessionSummary),
            diffComplexityScore: this.computeDiffComplexity(fileModifications),
            fileModificationCount: fileModifications.length,
        };
    }

    // ---------------------------------------------------------------------------
    // Test Stability
    // ---------------------------------------------------------------------------

    private computeTestStability(testRuns: TestRunCompletedPayload[]): Pick<
        QaMetricsResult,
        | 'flakinessImprovementDelta'
        | 'initialFailureCount'
        | 'finalFailureCount'
        | 'testRunAttempts'
        | 'flakyTestsDetected'
    > {
        if (testRuns.length === 0) {
            return {
                flakinessImprovementDelta: 0,
                initialFailureCount: 0,
                finalFailureCount: 0,
                testRunAttempts: 0,
                flakyTestsDetected: 0,
            };
        }

        const initialFailureCount = testRuns[0].failed;
        const finalFailureCount = testRuns[testRuns.length - 1].failed;

        // Flakiness improvement: how much the candidate reduced failures
        // Capped at 100, floor at 0 (we don't penalize if they started at 0 failures)
        const flakinessImprovementDelta = initialFailureCount > 0
            ? Math.min(100, Math.max(0, ((initialFailureCount - finalFailureCount) / initialFailureCount) * 100))
            : 0;

        // Count runs where outcome was inconsistent (flaky indicator)
        let flakyTestsDetected = 0;
        for (let i = 1; i < testRuns.length; i++) {
            if (testRuns[i].isFlaky) flakyTestsDetected++;
        }

        return {
            flakinessImprovementDelta,
            initialFailureCount,
            finalFailureCount,
            testRunAttempts: testRuns.length,
            flakyTestsDetected,
        };
    }

    // ---------------------------------------------------------------------------
    // Assertion Quality
    // ---------------------------------------------------------------------------

    private computeAssertionQuality(
        events: TelemetryEvent[],
        fileModifications: FileModifiedPayload[],
    ): Pick<QaMetricsResult, 'assertionDepthScore' | 'assertionCountInitial' | 'assertionCountFinal' | 'assertionDensityPerFile'> {
        const testRuns = this.extractTestRuns(events);

        const assertionCountInitial = testRuns.length > 0 ? testRuns[0].totalAssertions : 0;
        const assertionCountFinal = testRuns.length > 0 ? testRuns[testRuns.length - 1].totalAssertions : 0;

        // Score based on: did they add assertions? How many? 
        // 30 points for any improvement, up to 70 more for volume
        const delta = assertionCountFinal - assertionCountInitial;
        const baseScore = delta > 0 ? 30 : 0;
        const volumeScore = Math.min(70, delta * 3.5);  // ~20 assertions = max points
        const assertionDepthScore = Math.min(100, baseScore + volumeScore);

        // Compute per-file assertion density from file modifications
        const assertionDensityPerFile: Record<string, number> = {};
        for (const mod of fileModifications) {
            if (mod.filePath.includes('.spec') || mod.filePath.includes('.test') || mod.filePath.includes('playwright')) {
                // Heuristic: count assertion-like patterns (expect, assert, toBe, etc.)
                const assertionPattern = /\b(expect|assert|toBe|toEqual|toContain|toHaveText|toBeVisible)\b/g;
                const matches = (mod.diffHunk.match(assertionPattern) ?? []).length;
                assertionDensityPerFile[mod.filePath] = (assertionDensityPerFile[mod.filePath] ?? 0) + matches;
            }
        }

        return { assertionDepthScore, assertionCountInitial, assertionCountFinal, assertionDensityPerFile };
    }

    // ---------------------------------------------------------------------------
    // Negative Case Coverage
    // ---------------------------------------------------------------------------

    private computeNegativeCoverage(
        fileModifications: FileModifiedPayload[],
    ): Pick<QaMetricsResult, 'negativeCaseCoverage' | 'negativeCasesAdded'> {
        let negativeCasesAdded = 0;

        // Heuristic: look for negative test patterns in diffs of test files
        const negativePattern = /(?:test|it|describe)\([\s\S]{0,50}(?:fail|error|invalid|reject|not|unauthori|forbidden|missing|empty|null|undefined)/gi;

        for (const mod of fileModifications) {
            if (mod.filePath.includes('.spec') || mod.filePath.includes('.test') || mod.filePath.includes('playwright')) {
                const addedLines = mod.diffHunk
                    .split('\n')
                    .filter((line: string) => line.startsWith('+'))
                    .join('\n');
                const matches = addedLines.match(negativePattern) ?? [];
                negativeCasesAdded += matches.length;
            }
        }

        // Score: 100 = 10+ negative cases added (solid negative coverage)
        const negativeCaseCoverage = Math.min(100, negativeCasesAdded * 10);

        return { negativeCaseCoverage, negativeCasesAdded };
    }

    // ---------------------------------------------------------------------------
    // Stability Index (composite)
    // ---------------------------------------------------------------------------

    private computeStabilityIndex(
        testRuns: TestRunCompletedPayload[],
    ): Pick<QaMetricsResult, 'stabilityIndex'> {
        if (testRuns.length === 0) return { stabilityIndex: 0 };

        const final = testRuns[testRuns.length - 1];
        const totalTests = final.passed + final.failed + final.skipped;
        if (totalTests === 0) return { stabilityIndex: 0 };

        // Component 1: pass rate of final run
        const passRate = final.passed / totalTests;

        // Component 2: consistency (did they oscillate between pass/fail?)
        const consistencyPenalty = testRuns.filter((r) => r.isFlaky).length * 5;

        const stabilityIndex = Math.max(0, Math.min(100, passRate * 100 - consistencyPenalty));
        return { stabilityIndex };
    }

    // ---------------------------------------------------------------------------
    // Retry Loops (signal for poor debugging strategy)
    // ---------------------------------------------------------------------------

    private computeRetryLoops(testRuns: TestRunCompletedPayload[]): number {
        let retryLoops = 0;
        let consecutiveFails = 0;

        for (const run of testRuns) {
            if (run.failed > 0) {
                consecutiveFails++;
                if (consecutiveFails >= 3) retryLoops++; // 3+ consecutive fails without fix = retry loop
            } else {
                consecutiveFails = 0;
            }
        }
        return retryLoops;
    }

    // ---------------------------------------------------------------------------
    // Terminal Debugging Ratio
    // ---------------------------------------------------------------------------

    private computeTerminalRatio(summary: TelemetrySessionSummary): number {
        const total = summary.timePerPhaseMs.debugging + summary.timePerPhaseMs.coding + summary.timePerPhaseMs.testing;
        if (total === 0) return 0;
        return summary.timePerPhaseMs.debugging / total;
    }

    // ---------------------------------------------------------------------------
    // Diff Complexity Score
    // ---------------------------------------------------------------------------

    private computeDiffComplexity(modifications: FileModifiedPayload[]): number {
        if (modifications.length === 0) return 0;

        const totalLines = modifications.reduce((acc, m) => acc + m.linesAdded + m.linesRemoved, 0);
        const uniqueFiles = new Set(modifications.map((m) => m.filePath)).size;

        // Balanced complexity: touched many files AND made meaningful changes
        // Max score ~100 for 15+ files with 200+ total lines changed
        const fileScore = Math.min(50, uniqueFiles * 3.33);
        const lineScore = Math.min(50, totalLines * 0.25);

        return Math.round(fileScore + lineScore);
    }

    // ---------------------------------------------------------------------------
    // Event Extractors
    // ---------------------------------------------------------------------------

    private extractTestRuns(events: TelemetryEvent[]): TestRunCompletedPayload[] {
        return events
            .filter((e) => e.eventType === 'TEST_RUN_COMPLETED')
            .map((e) => e.payload as TestRunCompletedPayload);
    }

    private extractFileModifications(events: TelemetryEvent[]): FileModifiedPayload[] {
        return events
            .filter((e) => e.eventType === 'FILE_MODIFIED')
            .map((e) => e.payload as FileModifiedPayload);
    }

    private extractTerminalCommands(events: TelemetryEvent[]): TerminalCommandPayload[] {
        return events
            .filter((e) => e.eventType === 'TERMINAL_COMMAND')
            .map((e) => e.payload as TerminalCommandPayload);
    }
}
