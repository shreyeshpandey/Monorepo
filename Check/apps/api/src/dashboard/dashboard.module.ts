import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { CandidateSession } from '../session/session.entity';
import { SessionScore } from '../scoring/session-score.entity';
import { SessionMetrics } from '../metrics/session-metrics.entity';
import { AiEvaluation } from '../ai/ai-evaluation.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([CandidateSession, SessionScore, SessionMetrics, AiEvaluation]),
    ],
    controllers: [DashboardController],
})
export class DashboardModule { }
