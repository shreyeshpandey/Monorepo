import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('audit_log')
@Index(['actorId', 'createdAt'])
@Index(['resourceId', 'createdAt'])
export class AuditLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'actor_id', nullable: true })
    actorId: string;

    @Column({ name: 'actor_type' })
    actorType: string;

    @Column()
    action: string;

    @Column({ name: 'resource_id', nullable: true })
    resourceId: string;

    @Column({ name: 'resource_type', nullable: true })
    resourceType: string;

    @Column({ nullable: true })
    ipAddress: string;

    @Column({ name: 'user_agent', nullable: true })
    userAgent: string;

    @Column({ type: 'jsonb', default: {} })
    metadata: Record<string, unknown>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}
