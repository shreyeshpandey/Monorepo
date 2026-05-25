import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('session_scores')
export class SessionScore {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'session_id', unique: true })
    @Index()
    sessionId: string;

    @Column({ name: 'company_id' })
    companyId: string;

    @CreateDateColumn({ name: 'computed_at' })
    computedAt: Date;

    @Column({ name: 'score_version' })
    scoreVersion: string;

    @Column({ name: 'debugging_depth_score', type: 'numeric', precision: 5, scale: 2, nullable: true })
    debuggingDepthScore: number;

    @Column({ name: 'assertion_quality_score', type: 'numeric', precision: 5, scale: 2, nullable: true })
    assertionQualityScore: number;

    @Column({ name: 'stability_engineering_score', type: 'numeric', precision: 5, scale: 2, nullable: true })
    stabilityEngineeringScore: number;

    @Column({ name: 'test_architecture_score', type: 'numeric', precision: 5, scale: 2, nullable: true })
    testArchitectureScore: number;

    @Column({ name: 'ci_awareness_score', type: 'numeric', precision: 5, scale: 2, nullable: true })
    ciAwarenessScore: number;

    @Column({ name: 'performance_awareness_score', type: 'numeric', precision: 5, scale: 2, nullable: true })
    performanceAwarenessScore: number;

    @Column({ name: 'total_score', type: 'numeric', precision: 5, scale: 2 })
    totalScore: number;

    @Column({ name: 'weight_config_snapshot', type: 'jsonb' })
    weightConfigSnapshot: Record<string, unknown>;

    @Column()
    recommendation: 'strong_hire' | 'hire' | 'no_hire' | 'insufficient_signal';
}
