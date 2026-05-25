import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CandidateSession } from '../session/session.entity';
import { TelemetryEvent } from '../telemetry/telemetry-event.entity';
import { SessionMetrics } from '../metrics/session-metrics.entity';
import { SessionScore } from './session-score.entity';
import { AiEvaluationService } from '../ai/ai-evaluation.service';

// Import deterministic engines from shared packages
const { QaMetricsEngine } = require('@check/metrics');
const { WeightedScoringEngine } = require('@check/metrics');

/**
 * Scoring Pipeline Processor
 *
 * Runs as a Bull queue worker. Triggered after session ends (submitted or timeout).
 *
 * Pipeline:
 *   1. Load all telemetry events for session
 *   2. Build session summary
 *   3. Run deterministic metrics engine (QA in Phase 1)
 *   4. Run weighted scoring engine → final score
 *   5. Trigger async AI qualitative evaluation
 *   6. Persist metrics + score + recommendation
 *   7. Update session status to 'scored'
 */
@Injectable()
@Processor('sessions')
export class ScoringProcessor {
    private readonly logger = new Logger(ScoringProcessor.name);

    constructor(
        @InjectRepository(CandidateSession)
        private sessionRepo: Repository<CandidateSession>,
        @InjectRepository(TelemetryEvent)
        private telemetryRepo: Repository<TelemetryEvent>,
        @InjectRepository(SessionMetrics)
        private metricsRepo: Repository<SessionMetrics>,
        @InjectRepository(SessionScore)
        private scoreRepo: Repository<SessionScore>,
        private aiService: AiEvaluationService,
    ) { }

    @Process('score-session')
    async handleScoreSession(job: Job<{ sessionId: string }>) {
        const { sessionId } = job.data;
        this.logger.log(`Scoring session: ${sessionId}`);

        await this.sessionRepo.update(sessionId, { status: 'scoring' });

        try {
            // 1. Load all telemetry events
            const events = await this.telemetryRepo.find({
                where: { sessionId },
                order: { sequenceNumber: 'ASC' },
            });

            if (events.length < 5) {
                this.logger.warn(`Insufficient telemetry for session ${sessionId} (${events.length} events)`);
            }

            // 2. Build session summary from events
            const summary = this.buildSessionSummary(events);

            // 3. Run deterministic QA metrics
            const metricsEngine = new QaMetricsEngine();
            const qaMetrics = metricsEngine.compute(events, summary);

            // 4. Persist metrics
            const sessionMetrics = this.metricsRepo.create({
                sessionId,
                roleType: 'qa',
                flakinessDelta: qaMetrics.flakinessImprovementDelta,
                assertionDepthScore: qaMetrics.assertionDepthScore,
                negativeCaseCoverage: qaMetrics.negativeCaseCoverage,
                stabilityIndex: qaMetrics.stabilityIndex,
                testRunAttempts: qaMetrics.testRunAttempts,
                finalPassCount: qaMetrics.finalPassCount ?? 0,
                finalFailCount: qaMetrics.finalFailureCount ?? 0,
                totalDurationMs: summary.durationMs,
                timeDebuggingMs: summary.timePerPhaseMs?.debugging ?? 0,
                timeCodingMs: summary.timePerPhaseMs?.coding ?? 0,
                timeTestingMs: summary.timePerPhaseMs?.testing ?? 0,
                terminalCommandCount: summary.terminalCommandBreakdown
                    ? Object.values(summary.terminalCommandBreakdown).reduce((a: any, b: any) => a + b, 0)
                    : 0,
                fileModificationCount: summary.fileModificationTimeline?.length ?? 0,
                integrationBreaks: summary.integrationBreakageEvents ?? 0,
                retryLoopCount: qaMetrics.retryLoopCount,
                diffComplexityScore: qaMetrics.diffComplexityScore,
                metricsJson: qaMetrics,
            });

            await this.metricsRepo.save(sessionMetrics);

            // 5. Run weighted scoring
            const scoringEngine = new WeightedScoringEngine();
            const scoringResult = scoringEngine.computeQaScore(qaMetrics);

            // Load session to get companyId
            const session = await this.sessionRepo.findOne({ where: { id: sessionId } });

            // 6. Persist score
            const score = this.scoreRepo.create({
                sessionId,
                companyId: session!.companyId,
                scoreVersion: scoringResult.weightConfigVersion,
                debuggingDepthScore: scoringResult.components.find((c) => c.key === 'debugging_depth')?.rawScore,
                assertionQualityScore: scoringResult.components.find((c) => c.key === 'assertion_quality')?.rawScore,
                stabilityEngineeringScore: scoringResult.components.find((c) => c.key === 'stability_engineering')?.rawScore,
                testArchitectureScore: scoringResult.components.find((c) => c.key === 'test_architecture')?.rawScore,
                ciAwarenessScore: scoringResult.components.find((c) => c.key === 'ci_awareness')?.rawScore,
                performanceAwarenessScore: scoringResult.components.find((c) => c.key === 'performance_awareness')?.rawScore,
                totalScore: scoringResult.totalScore,
                weightConfigSnapshot: scoringResult.components,
                recommendation: scoringResult.recommendation,
            });

            await this.scoreRepo.save(score);

            // 7. Update session status
            await this.sessionRepo.update(sessionId, { status: 'scored' });

            // 8. Trigger AI evaluation asynchronously (does not block scoring)
            this.aiService.evaluateAsync(sessionId, qaMetrics, scoringResult).catch((err) =>
                this.logger.error(`AI evaluation failed for ${sessionId}: ${err.message}`),
            );

            this.logger.log(
                `Session scored: ${sessionId} → ${scoringResult.totalScore.toFixed(1)} (${scoringResult.recommendation})`,
            );
        } catch (err) {
            this.logger.error(`Scoring failed for ${sessionId}: ${err.message}`, err.stack);
            await this.sessionRepo.update(sessionId, { status: 'error' });
            throw err;
        }
    }

    /**
     * Builds a lightweight session summary from the raw event stream.
     * This is passed to the deterministic metrics engines.
     */
    private buildSessionSummary(events: TelemetryEvent[]) {
        const startEvent = events.find((e) => e.eventType === 'SESSION_STARTED');
        const endEvent = events.find((e) =>
            e.eventType === 'SESSION_SUBMITTED' || e.eventType === 'SESSION_TIMEOUT',
        );

        const durationMs = startEvent && endEvent
            ? endEvent.serverTimestamp.getTime() - startEvent.serverTimestamp.getTime()
            : 0;

        const testRuns = events.filter((e) => e.eventType === 'TEST_RUN_COMPLETED');
        const failureCurve = testRuns.map((e) => (e.payload as any).failed ?? 0);

        const terminalCmds = events.filter((e) => e.eventType === 'TERMINAL_COMMAND');
        const terminalBreakdown: Record<string, number> = {};
        for (const e of terminalCmds) {
            const cat = (e.payload as any).category ?? 'unknown';
            terminalBreakdown[cat] = (terminalBreakdown[cat] ?? 0) + 1;
        }

        const fileMods = events
            .filter((e) => e.eventType === 'FILE_MODIFIED')
            .map((e) => ({
                timestamp: e.serverTimestamp,
                filePath: (e.payload as any).filePath,
                linesAdded: (e.payload as any).linesAdded ?? 0,
                linesRemoved: (e.payload as any).linesRemoved ?? 0,
            }));

        const integrationBreaks = events.filter((e) => e.eventType === 'INTEGRATION_BREAK').length;
        const integrationRestores = events.filter((e) => e.eventType === 'INTEGRATION_RESTORE').length;

        // Rough phase timing based on event density windows
        const testingMs = testRuns.reduce((sum, e) => sum + ((e.payload as any).durationMs ?? 0), 0);
        const debugMs = terminalCmds.length * 8000;          // rough 8s per command average
        const codingMs = Math.max(0, durationMs - testingMs - debugMs);

        return {
            sessionId: events[0]?.sessionId ?? '',
            totalEvents: events.length,
            durationMs,
            fileModificationTimeline: fileMods,
            testRunAttempts: testRuns.length,
            failureProgressionCurve: failureCurve,
            assertionDensityChange: [],
            terminalCommandBreakdown: terminalBreakdown,
            timePerPhaseMs: { debugging: debugMs, coding: codingMs, testing: testingMs, reading: 0 },
            integrationBreakageEvents: integrationBreaks,
            integrationRestorationEvents: integrationRestores,
        };
    }
}
