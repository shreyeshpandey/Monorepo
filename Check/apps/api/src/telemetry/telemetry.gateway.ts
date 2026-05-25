import {
    WebSocketGateway, WebSocketServer, SubscribeMessage,
    OnGatewayConnection, OnGatewayDisconnect, ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { TelemetryEvent } from './telemetry-event.entity';

/**
 * Telemetry WebSocket Gateway
 *
 * The sidecar agent inside each candidate container connects here.
 * Events are:
 *   1. Persisted to the telemetry_events table (append-only)
 *   2. Published to Redis Pub/Sub for real-time dashboard streaming
 *   3. Enqueued for metrics computation on session completion
 *
 * Connection URL: ws://<api>/telemetry/ws/:sessionId
 */
@Injectable()
@WebSocketGateway({
    namespace: '/telemetry',
    cors: { origin: process.env.CANDIDATE_APP_URL ?? 'http://localhost:3000' },
    transports: ['websocket'],
})
export class TelemetryGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(TelemetryGateway.name);

    // sessionId → connected socket(s)
    private sessionSockets = new Map<string, Set<string>>();

    constructor(
        @InjectRepository(TelemetryEvent)
        private telemetryRepo: Repository<TelemetryEvent>,
        @InjectQueue('telemetry')
        private telemetryQueue: Queue,
    ) { }

    handleConnection(client: Socket) {
        const sessionId = client.handshake.query.sessionId as string;
        if (!sessionId) {
            this.logger.warn(`Connection rejected — no sessionId`);
            client.disconnect();
            return;
        }
        client.data.sessionId = sessionId;
        client.join(`session:${sessionId}`);

        if (!this.sessionSockets.has(sessionId)) {
            this.sessionSockets.set(sessionId, new Set());
        }
        this.sessionSockets.get(sessionId)!.add(client.id);

        this.logger.log(`Sidecar connected: session=${sessionId}`);
    }

    handleDisconnect(client: Socket) {
        const { sessionId } = client.data;
        if (sessionId) {
            const sockets = this.sessionSockets.get(sessionId);
            sockets?.delete(client.id);
            if (sockets?.size === 0) this.sessionSockets.delete(sessionId);
        }
        this.logger.log(`Sidecar disconnected: session=${sessionId}`);
    }

    /**
     * Main telemetry ingestion handler.
     * Receives events batched from the sidecar agent.
     */
    @SubscribeMessage('telemetry:batch')
    async handleTelemetryBatch(
        @ConnectedSocket() client: Socket,
        @MessageBody() events: any[],
    ) {
        const { sessionId } = client.data;
        if (!sessionId || !Array.isArray(events)) return;

        const now = new Date();
        const entities: TelemetryEvent[] = events.map((e) => {
            const ev = new TelemetryEvent();
            ev.sessionId = sessionId;
            ev.eventType = e.eventType;
            ev.sequenceNumber = e.sequenceNumber;
            ev.clientTimestamp = new Date(e.clientTimestamp ?? e.timestamp);
            ev.serverTimestamp = now;
            ev.payload = e.payload ?? {};
            return ev;
        });

        // Bulk insert — append-only
        await this.telemetryRepo.save(entities);

        // Forward to dashboard WebSocket room (real-time company view)
        this.server.to(`session:${sessionId}`).emit('telemetry:live', events);

        // Check for terminal events needing immediate side effects
        for (const e of events) {
            if (e.eventType === 'TEST_RUN_COMPLETED') {
                await this.telemetryQueue.add('process-test-run', { sessionId, event: e });
            }
            if (e.eventType === 'SESSION_SUBMITTED' || e.eventType === 'SESSION_TIMEOUT') {
                await this.telemetryQueue.add('finalize-session', { sessionId }, { priority: 1 });
            }
        }
    }

    /**
     * Called by CandidateWorkspace UI to subscribe to live telemetry for a session.
     * (Company dashboard observers join via the same mechanism)
     */
    @SubscribeMessage('session:observe')
    handleObserve(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { sessionId: string; token: string },
    ) {
        // TODO: validate JWT token before joining
        client.join(`session:${data.sessionId}`);
        this.logger.log(`Observer joined session: ${data.sessionId}`);
    }

    /**
     * Returns the count of real-time events received for a session.
     * Used by the metrics engine to know when it has the full stream.
     */
    async getEventCount(sessionId: string): Promise<number> {
        return this.telemetryRepo.count({ where: { sessionId } });
    }

    /**
     * Streams a terminal command output chunk to the candidate's browser terminal.
     * Called by SessionService when the execution engine produces output.
     */
    pushTerminalOutput(sessionId: string, chunk: string) {
        this.server.to(`session:${sessionId}`).emit('terminal:output', { chunk });
    }
}
