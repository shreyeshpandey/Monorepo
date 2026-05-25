import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionMetrics } from './session-metrics.entity';

@Module({
    imports: [TypeOrmModule.forFeature([SessionMetrics])],
    exports: [TypeOrmModule],
})
export class MetricsModule { }
