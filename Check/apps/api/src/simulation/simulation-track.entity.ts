import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
} from 'typeorm';

export type SimulationStatus = 'draft' | 'active' | 'deprecated';

@Entity('simulation_tracks')
export class SimulationTrack {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    slug: string;

    @Column()
    title: string;

    @Column({ name: 'role_type' })
    roleType: string;

    @Column({ default: 1 })
    version: number;

    @Column({ type: 'varchar', default: 'draft' })
    status: SimulationStatus;

    @Column({ name: 'time_limit_minutes', default: 120 })
    timeLimitMinutes: number;

    @Column({ name: 'weight_config', type: 'jsonb' })
    weightConfig: Record<string, unknown>;

    @Column({ name: 'docker_image_tag' })
    dockerImageTag: string;

    @Column({ nullable: true })
    description: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}
