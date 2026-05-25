import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Invitation } from '../invite/invite.entity';
import { SimulationTrack } from '../simulation/simulation-track.entity';
import { Company } from '../company/company.entity';

export type SessionStatus =
    | 'provisioning' | 'active' | 'submitted'
    | 'timedout' | 'scoring' | 'scored' | 'error';

@Entity('candidate_sessions')
export class CandidateSession {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'invitation_id', unique: true })
    invitationId: string;

    @ManyToOne(() => Invitation)
    @JoinColumn({ name: 'invitation_id' })
    invitation: Invitation;

    @Column({ name: 'simulation_track_id' })
    simulationTrackId: string;

    @ManyToOne(() => SimulationTrack)
    @JoinColumn({ name: 'simulation_track_id' })
    simulationTrack: SimulationTrack;

    @Column({ name: 'company_id' })
    companyId: string;

    @ManyToOne(() => Company)
    @JoinColumn({ name: 'company_id' })
    company: Company;

    @Column({ name: 'candidate_email' })
    candidateEmail: string;

    @Column({ type: 'varchar', default: 'provisioning' })
    status: SessionStatus;

    @Column({ name: 'container_id', nullable: true })
    containerId: string;

    @Column({ name: 'workspace_volume', nullable: true })
    workspaceVolume: string;

    @Column({ name: 'started_at', nullable: true })
    startedAt: Date;

    @Column({ name: 'submitted_at', nullable: true })
    submittedAt: Date;

    @Column({ name: 'timed_out_at', nullable: true })
    timedOutAt: Date;

    @Column({ name: 'time_limit_minutes' })
    timeLimitMinutes: number;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}
