import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ThrottlerModule } from '@nestjs/throttler';

import { AuthModule } from './auth/auth.module';
import { InviteModule } from './invite/invite.module';
import { SessionModule } from './session/session.module';
import { TelemetryModule } from './telemetry/telemetry.module';
import { MetricsModule } from './metrics/metrics.module';
import { ScoringModule } from './scoring/scoring.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuditModule } from './audit/audit.module';

// Entity list — TypeORM needs all entities registered
import { Company } from './company/company.entity';
import { Invitation } from './invite/invite.entity';
import { SimulationTrack } from './simulation/simulation-track.entity';
import { CandidateSession } from './session/session.entity';
import { TelemetryEvent } from './telemetry/telemetry-event.entity';
import { SessionMetrics } from './metrics/session-metrics.entity';
import { SessionScore } from './scoring/session-score.entity';
import { AiEvaluation } from './ai/ai-evaluation.entity';
import { AuditLog } from './audit/audit-log.entity';

const ALL_ENTITIES = [
  Company, Invitation, SimulationTrack, CandidateSession,
  TelemetryEvent, SessionMetrics, SessionScore, AiEvaluation, AuditLog,
];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        synchronize: false,
        logging: config.get('NODE_ENV') === 'development',
        entities: ALL_ENTITIES,
        ssl: config.get('NODE_ENV') === 'production'
          ? { rejectUnauthorized: true }
          : false,
      }),
    }),

    // Redis-backed Bull queue — all queues share this connection
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('REDIS_HOST', 'localhost'),
          port: parseInt(config.get('REDIS_PORT', '6379')),
        },
      }),
    }),

    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 10 },
      { name: 'long', ttl: 60000, limit: 100 },
    ]),

    AuditModule,
    AuthModule,
    InviteModule,
    SessionModule,
    TelemetryModule,
    MetricsModule,
    ScoringModule,
    DashboardModule,
  ],
})
export class AppModule { }
