import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Company } from '../company/company.entity';
import { SimulationTrack } from '../simulation/simulation-track.entity';

export type InviteStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

@Entity('invitations')
export class Invitation {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'company_id' })
    companyId: string;

    @ManyToOne(() => Company)
    @JoinColumn({ name: 'company_id' })
    company: Company;

    @Column({ name: 'simulation_track_id' })
    simulationTrackId: string;

    @ManyToOne(() => SimulationTrack)
    @JoinColumn({ name: 'simulation_track_id' })
    simulationTrack: SimulationTrack;

    @Column({ name: 'candidate_email' })
    candidateEmail: string;

    @Column({ name: 'token_hash', unique: true })
    tokenHash: string;

    @Column({ type: 'varchar', default: 'pending' })
    status: InviteStatus;

    @Column({ name: 'created_by', nullable: true })
    createdBy: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @Column({ name: 'expires_at' })
    expiresAt: Date;

    @Column({ name: 'accepted_at', nullable: true })
    acceptedAt: Date;

    @Column({ name: 'revoked_at', nullable: true })
    revokedAt: Date;
}
