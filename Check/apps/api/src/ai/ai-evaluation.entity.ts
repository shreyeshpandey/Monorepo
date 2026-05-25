import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('ai_evaluations')
export class AiEvaluation {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'session_id', unique: true })
    @Index()
    sessionId: string;

    @Column({ name: 'model_used' })
    modelUsed: string;

    @Column({ name: 'prompt_version' })
    promptVersion: string;

    @CreateDateColumn({ name: 'generated_at' })
    generatedAt: Date;

    @Column({ name: 'reasoning_summary', type: 'text' })
    reasoningSummary: string;

    @Column({ name: 'code_clarity_analysis', type: 'text' })
    codeClarityAnalysis: string;

    @Column({ name: 'architecture_maturity', type: 'text' })
    architectureMaturity: string;

    @Column({ name: 'stability_awareness', type: 'text' })
    stabilityAwareness: string;

    @Column({ name: 'system_thinking', type: 'text' })
    systemThinking: string;

    @Column({ type: 'jsonb', default: [] })
    strengths: string[];

    @Column({ type: 'jsonb', default: [] })
    concerns: string[];

    @Column({ name: 'raw_llm_response', type: 'jsonb' })
    rawLlmResponse: Record<string, unknown>;
}
