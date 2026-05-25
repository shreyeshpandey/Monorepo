import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CandidateSession } from '../session/session.entity';
import { SessionScore } from '../scoring/session-score.entity';
import { SessionMetrics } from '../metrics/session-metrics.entity';
import { AiEvaluation } from '../ai/ai-evaluation.entity';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
    constructor(
        @InjectRepository(CandidateSession)
        private sessionRepo: Repository<CandidateSession>,
        @InjectRepository(SessionScore)
        private scoreRepo: Repository<SessionScore>,
        @InjectRepository(SessionMetrics)
        private metricsRepo: Repository<SessionMetrics>,
        @InjectRepository(AiEvaluation)
        private aiRepo: Repository<AiEvaluation>,
    ) { }

    /**
     * GET /dashboard/candidates?companyId=:id
     * Returns all scored candidates for a company.
     */
    @Get('candidates')
    @ApiOperation({ summary: 'List all evaluated candidates for a company' })
    async listCandidates(@Query('companyId') companyId: string) {
        const sessions = await this.sessionRepo.find({
            where: { companyId },
            relations: ['simulationTrack'],
            order: { createdAt: 'DESC' },
        });

        // Load scores in parallel
        const scoreMap = new Map<string, SessionScore>();
        const scores = await this.scoreRepo.find({
            where: sessions.map((s) => ({ sessionId: s.id })).slice(0, 100),
        });
        scores.forEach((s) => scoreMap.set(s.sessionId, s));

        return sessions.map((session) => {
            const score = scoreMap.get(session.id);
            return {
                sessionId: session.id,
                candidateEmail: session.candidateEmail,
                simulation: session.simulationTrack?.title,
                status: session.status,
                submittedAt: session.submittedAt,
                totalScore: score?.totalScore,
                recommendation: score?.recommendation,
            };
        });
    }

    /**
     * GET /dashboard/candidates/:sessionId/report
     * Returns the full evaluation report for a single candidate.
     * Includes: score breakdown, AI qualitative analysis, behavioral metrics.
     */
    @Get('candidates/:sessionId/report')
    @ApiOperation({ summary: 'Get full evaluation report for a candidate' })
    async getCandidateReport(@Param('sessionId') sessionId: string) {
        const [session, score, metrics, ai] = await Promise.all([
            this.sessionRepo.findOne({
                where: { id: sessionId },
                relations: ['simulationTrack', 'company'],
            }),
            this.scoreRepo.findOne({ where: { sessionId } }),
            this.metricsRepo.findOne({ where: { sessionId } }),
            this.aiRepo.findOne({ where: { sessionId } }),
        ]);

        if (!session) return null;

        return {
            session: {
                id: session.id,
                candidateEmail: session.candidateEmail,
                status: session.status,
                startedAt: session.startedAt,
                submittedAt: session.submittedAt,
                timeLimitMinutes: session.timeLimitMinutes,
                simulation: session.simulationTrack?.title,
                company: session.company?.name,
            },
            score: score ? {
                totalScore: score.totalScore,
                recommendation: score.recommendation,
                scoreVersion: score.scoreVersion,
                computedAt: score.computedAt,
                components: score.weightConfigSnapshot,
            } : null,
            metrics: metrics ? {
                flakinessDelta: metrics.flakinessDelta,
                assertionDepthScore: metrics.assertionDepthScore,
                negativeCaseCoverage: metrics.negativeCaseCoverage,
                stabilityIndex: metrics.stabilityIndex,
                testRunAttempts: metrics.testRunAttempts,
                totalDurationMs: metrics.totalDurationMs,
                timeDebuggingMs: metrics.timeDebuggingMs,
                retryLoopCount: metrics.retryLoopCount,
                diffComplexityScore: metrics.diffComplexityScore,
                fileModificationCount: metrics.fileModificationCount,
                terminalCommandCount: metrics.terminalCommandCount,
            } : null,
            ai: ai ? {
                reasoningSummary: ai.reasoningSummary,
                codeClarityAnalysis: ai.codeClarityAnalysis,
                architectureMaturity: ai.architectureMaturity,
                stabilityAwareness: ai.stabilityAwareness,
                systemThinking: ai.systemThinking,
                strengths: ai.strengths,
                concerns: ai.concerns,
                // Raw response intentionally withheld from API — available in DB for audit
            } : null,
        };
    }
}
