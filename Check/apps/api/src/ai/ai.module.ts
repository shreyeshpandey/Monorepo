import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiEvaluation } from './ai-evaluation.entity';
import { AiEvaluationService } from './ai-evaluation.service';

@Module({
    imports: [TypeOrmModule.forFeature([AiEvaluation])],
    providers: [AiEvaluationService],
    exports: [AiEvaluationService],
})
export class AiModule { }
