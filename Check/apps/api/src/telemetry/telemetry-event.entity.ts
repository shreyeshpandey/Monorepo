import {
    Entity, PrimaryGeneratedColumn, Column, Index,
} from 'typeorm';

@Entity('telemetry_events')
@Index(['sessionId', 'sequenceNumber'])
@Index(['sessionId', 'eventType'])
export class TelemetryEvent {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'session_id' })
    @Index()
    sessionId: string;

    @Column({ name: 'event_type' })
    eventType: string;

    @Column({ name: 'sequence_number', type: 'bigint' })
    sequenceNumber: number;

    @Column({ name: 'client_timestamp', type: 'timestamptz' })
    clientTimestamp: Date;

    @Column({ name: 'server_timestamp', type: 'timestamptz', default: () => 'NOW()' })
    serverTimestamp: Date;

    @Column({ type: 'jsonb' })
    payload: Record<string, unknown>;
}
