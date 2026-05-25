import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { CandidateSession } from './session.entity';
import { Invitation } from '../invite/invite.entity';
import { SimulationTrack } from '../simulation/simulation-track.entity';
import { TelemetryGateway } from '../telemetry/telemetry.gateway';

// The ExecutionEngine is instantiated as a singleton and injected
// In production: replace with a proper NestJS provider wrapping dockerode
const { ExecutionEngine } = require('@check/execution-engine');

@Injectable()
export class SessionService {
    private readonly logger = new Logger(SessionService.name);
    private engine = new ExecutionEngine();

    constructor(
        @InjectRepository(CandidateSession)
        private sessionRepo: Repository<CandidateSession>,
        @InjectRepository(Invitation)
        private invitationRepo: Repository<Invitation>,
        @InjectRepository(SimulationTrack)
        private simulationRepo: Repository<SimulationTrack>,
        @InjectQueue('sessions')
        private sessionQueue: Queue,
        private telemetryGateway: TelemetryGateway,
    ) {
        // Listen to execution engine events
        this.engine.on('workspace:provisioned', (handle) => {
            this.logger.log(`Workspace provisioned: session=${handle.sessionId}`);
        });
        this.engine.on('workspace:teardown', ({ handle, reason }) => {
            this.handleTeardown(handle.sessionId, reason);
        });
    }

    /**
     * Creates a new candidate session from an accepted invitation.
     * Provisions the Docker workspace container.
     */
    async createSession(invitationId: string): Promise<CandidateSession> {
        const invitation = await this.invitationRepo.findOne({
            where: { id: invitationId, status: 'accepted' },
            relations: ['simulationTrack'],
        });

        if (!invitation) {
            throw new NotFoundException('Invitation not found or not accepted');
        }

        // Guard against duplicate sessions
        const existing = await this.sessionRepo.findOne({ where: { invitationId } });
        if (existing) return existing;

        const track = invitation.simulationTrack;

        // Create session record
        const session = this.sessionRepo.create({
            invitationId,
            simulationTrackId: track.id,
            companyId: invitation.companyId,
            candidateEmail: invitation.candidateEmail,
            status: 'provisioning',
            timeLimitMinutes: track.timeLimitMinutes,
        });

        await this.sessionRepo.save(session);

        // Provision Docker container
        try {
            const handle = await this.engine.provisionWorkspace({
                simulationSlug: track.slug,
                candidateSessionId: session.id,
                timeLimitMinutes: track.timeLimitMinutes,
                cpuQuota: 50000,                          // 0.5 vCPU
                memoryLimitMb: 512,
                workspaceImageTag: track.dockerImageTag,
                telemetryApiUrl: process.env.API_INTERNAL_URL ?? 'http://localhost:3001',
            });

            await this.sessionRepo.update(session.id, {
                status: 'active',
                containerId: handle.containerId,
                workspaceVolume: handle.workspaceVolumeName,
                startedAt: handle.startedAt,
            });

            session.status = 'active';
        } catch (err) {
            this.logger.error(`Container provisioning failed: ${err.message}`);
            await this.sessionRepo.update(session.id, { status: 'error' });
            session.status = 'error';
        }

        return session;
    }

    /**
     * Executes a terminal command in the candidate's container.
     * Streams output chunks back via the telemetry WebSocket.
     */
    async execCommand(sessionId: string, command: string[]): Promise<{ exitCode: number }> {
        const session = await this.getActiveSession(sessionId);

        return this.engine.execCommand(
            session.id,
            command,
            (chunk: string) => this.telemetryGateway.pushTerminalOutput(sessionId, chunk),
        );
    }

    /**
     * Handles the session submission flow.
     * Triggers teardown → metrics computation → scoring → AI evaluation.
     */
    async submitSession(sessionId: string): Promise<void> {
        const session = await this.getActiveSession(sessionId);

        await this.sessionRepo.update(session.id, {
            status: 'submitted',
            submittedAt: new Date(),
        });

        await this.engine.teardownWorkspace(session.id, 'submitted');

        // Enqueue scoring pipeline
        await this.sessionQueue.add('score-session', { sessionId }, {
            priority: 1,
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
        });

        this.logger.log(`Session submitted and queued for scoring: ${sessionId}`);
    }

    /**
     * Getter used by the REST controller to return session status.
     */
    async getSession(sessionId: string): Promise<CandidateSession> {
        const session = await this.sessionRepo.findOne({
            where: { id: sessionId },
            relations: ['simulationTrack', 'company'],
        });
        if (!session) throw new NotFoundException('Session not found');
        return session;
    }

    private async getActiveSession(sessionId: string): Promise<CandidateSession> {
        const session = await this.sessionRepo.findOne({ where: { id: sessionId, status: 'active' } });
        if (!session) throw new BadRequestException('No active session found');
        return session;
    }

    private async handleTeardown(sessionId: string, reason: string) {
        const status = reason === 'timeout' ? 'timedout' : 'submitted';
        await this.sessionRepo.update(
            { id: sessionId },
            { status, ...(reason === 'timeout' ? { timedOutAt: new Date() } : {}) },
        );
        // Trigger scoring pipeline
        await this.sessionQueue.add('score-session', { sessionId }, { priority: 1 });
    }
}
