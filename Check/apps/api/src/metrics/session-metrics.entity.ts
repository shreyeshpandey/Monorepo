import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('session_metrics')
export class SessionMetrics {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'session_id', unique: true })
    @Index()
    sessionId: string;

    @Column({ name: 'role_type' })
    roleType: string;

    @CreateDateColumn({ name: 'computed_at' })
    computedAt: Date;

    // QA-specific
    @Column({ name: 'flakiness_delta', type: 'numeric', precision: 5, scale: 2, nullable: true })
    flakinessDelta: number;

    @Column({ name: 'assertion_depth_score', type: 'numeric', precision: 5, scale: 2, nullable: true })
    assertionDepthScore: number;

    @Column({ name: 'negative_case_coverage', type: 'numeric', precision: 5, scale: 2, nullable: true })
    negativeCaseCoverage: number;

    @Column({ name: 'stability_index', type: 'numeric', precision: 5, scale: 2, nullable: true })
    stabilityIndex: number;

    @Column({ name: 'test_run_attempts', nullable: true })
    testRunAttempts: number;

    @Column({ name: 'final_pass_count', nullable: true })
    finalPassCount: number;

    @Column({ name: 'final_fail_count', nullable: true })
    finalFailCount: number;

    // Role-agnostic
    @Column({ name: 'total_duration_ms', type: 'bigint', nullable: true })
    totalDurationMs: number;

    @Column({ name: 'time_debugging_ms', type: 'bigint', nullable: true })
    timeDebuggingMs: number;

    @Column({ name: 'time_coding_ms', type: 'bigint', nullable: true })
    timeCodingMs: number;

    @Column({ name: 'time_testing_ms', type: 'bigint', nullable: true })
    timeTestingMs: number;

    @Column({ name: 'terminal_command_count', nullable: true })
    terminalCommandCount: number;

    @Column({ name: 'file_modification_count', nullable: true })
    fileModificationCount: number;

    @Column({ name: 'integration_breaks', nullable: true })
    integrationBreaks: number;

    @Column({ name: 'retry_loop_count', nullable: true })
    retryLoopCount: number;

    @Column({ name: 'diff_complexity_score', type: 'numeric', precision: 5, scale: 2, nullable: true })
    diffComplexityScore: number;

    @Column({ name: 'metrics_json', type: 'jsonb', default: {} })
    metricsJson: Record<string, unknown>;
}
