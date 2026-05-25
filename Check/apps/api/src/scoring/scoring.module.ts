import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ScoringProcessor } from './scoring.processor';
import { SessionScore } from './session-score.entity';
import { SessionMetrics } from '../metrics/session-metrics.entity';
import { TelemetryEvent } from '../telemetry/telemetry-event.entity';
import { CandidateSession } from '../session/session.entity';
import { AiModule } from '../ai/ai.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([SessionScore, SessionMetrics, TelemetryEvent, CandidateSession]),
        BullModule.registerQueue({ name: 'sessions' }),
        AiModule,
    ],
    providers: [ScoringProcessor],
    exports: [ScoringProcessor],
})
export class ScoringModule { }
