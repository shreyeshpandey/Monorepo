import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { TelemetryGateway } from './telemetry.gateway';
import { TelemetryEvent } from './telemetry-event.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([TelemetryEvent]),
        BullModule.registerQueue({ name: 'telemetry' }),
    ],
    providers: [TelemetryGateway],
    exports: [TelemetryGateway],
})
export class TelemetryModule { }
