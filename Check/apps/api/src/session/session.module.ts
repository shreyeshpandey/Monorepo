import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { SessionService } from './session.service';
import { SessionController } from './session.controller';
import { CandidateSession } from './session.entity';
import { Invitation } from '../invite/invite.entity';
import { SimulationTrack } from '../simulation/simulation-track.entity';
import { TelemetryModule } from '../telemetry/telemetry.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([CandidateSession, Invitation, SimulationTrack]),
        BullModule.registerQueue({ name: 'sessions' }),
        TelemetryModule,
    ],
    controllers: [SessionController],
    providers: [SessionService],
    exports: [SessionService],
})
export class SessionModule { }
