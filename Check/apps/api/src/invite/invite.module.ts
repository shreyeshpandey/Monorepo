import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Invitation } from './invite.entity';
import { SimulationTrack } from '../simulation/simulation-track.entity';
import { InviteService } from './invite.service';
import { InviteController } from './invite.controller';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Invitation, SimulationTrack]),
        AuditModule,
    ],
    controllers: [InviteController],
    providers: [InviteService],
    exports: [InviteService],
})
export class InviteModule { }
