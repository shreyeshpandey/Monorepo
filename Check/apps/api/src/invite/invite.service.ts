import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'crypto';
import * as nodemailer from 'nodemailer';
import { Invitation } from './invite.entity';
import { SimulationTrack } from '../simulation/simulation-track.entity';
import { CreateInviteDto } from './dto/create-invite.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class InviteService {
    constructor(
        @InjectRepository(Invitation)
        private invitationRepo: Repository<Invitation>,
        @InjectRepository(SimulationTrack)
        private simulationRepo: Repository<SimulationTrack>,
        private config: ConfigService,
        private audit: AuditService,
    ) { }

    /**
     * Creates a secure, one-time invitation for a candidate.
     *
     * Security model:
     *  - Generate 32-byte cryptographic random token
     *  - Store only the SHA-256 hash in the database
     *  - Send plain token via email (never stored)
     *  - Token expires in 7 days
     */
    async createInvite(dto: CreateInviteDto, createdByUserId: string): Promise<void> {
        const simulation = await this.simulationRepo.findOne({
            where: { id: dto.simulationTrackId, status: 'active' },
        });

        if (!simulation) {
            throw new NotFoundException('Simulation track not found or not active');
        }

        // Check for existing active invite
        const existing = await this.invitationRepo.findOne({
            where: {
                companyId: dto.companyId,
                candidateEmail: dto.candidateEmail.toLowerCase(),
                simulationTrackId: dto.simulationTrackId,
                status: 'pending',
            },
        });

        if (existing) {
            throw new BadRequestException('An active invitation already exists for this candidate');
        }

        // Generate cryptographically secure one-time token
        const plainToken = randomBytes(32).toString('hex');
        const tokenHash = createHash('sha256').update(plainToken).digest('hex');

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        const invitation = this.invitationRepo.create({
            companyId: dto.companyId,
            simulationTrackId: dto.simulationTrackId,
            candidateEmail: dto.candidateEmail.toLowerCase(),
            tokenHash,
            expiresAt,
            createdBy: createdByUserId,
        });

        await this.invitationRepo.save(invitation);

        // Send invite email (plain token, never the hash)
        await this.sendInviteEmail(
            dto.candidateEmail,
            plainToken,
            simulation.title,
            expiresAt,
        );

        await this.audit.log({
            actorId: createdByUserId,
            actorType: 'user',
            action: 'invite.created',
            resourceId: invitation.id,
            resourceType: 'invitation',
            metadata: {
                candidateEmail: dto.candidateEmail,
                simulationSlug: simulation.slug,
            },
        });
    }

    /**
     * Validates and accepts an invitation using the plain-text token.
     * Returns the invitation record for session provisioning.
     */
    async acceptInvite(plainToken: string): Promise<Invitation> {
        const tokenHash = createHash('sha256').update(plainToken).digest('hex');

        const invitation = await this.invitationRepo.findOne({
            where: { tokenHash, status: 'pending' },
            relations: ['simulationTrack'],
        });

        if (!invitation) {
            throw new BadRequestException('Invalid or expired invitation token');
        }

        if (invitation.expiresAt < new Date()) {
            await this.invitationRepo.update(invitation.id, { status: 'expired' });
            throw new BadRequestException('This invitation has expired');
        }

        await this.invitationRepo.update(invitation.id, {
            status: 'accepted',
            acceptedAt: new Date(),
        });

        return invitation;
    }

    private async sendInviteEmail(
        to: string,
        token: string,
        simulationTitle: string,
        expiresAt: Date,
    ): Promise<void> {
        const baseUrl = this.config.get<string>('CANDIDATE_APP_URL', 'http://localhost:3000');
        const inviteUrl = `${baseUrl}/workspace/join?token=${token}`;

        // In production: replace with SES/SendGrid
        const transporter = nodemailer.createTransport({
            host: this.config.get('SMTP_HOST', 'localhost'),
            port: parseInt(this.config.get('SMTP_PORT', '1025')),
            secure: false,
        });

        await transporter.sendMail({
            from: this.config.get('SMTP_FROM', 'no-reply@checkplatform.io'),
            to,
            subject: `You've been invited to complete a ${simulationTitle}`,
            html: `
        <p>You have been invited to participate in a skill evaluation.</p>
        <p><strong>Simulation:</strong> ${simulationTitle}</p>
        <p><strong>Time Limit:</strong> 2 hours</p>
        <p><strong>Expires:</strong> ${expiresAt.toDateString()}</p>
        <p>
          <a href="${inviteUrl}" style="background:#1a1a2e;color:#fff;padding:12px 24px;
          text-decoration:none;border-radius:6px;display:inline-block;">
            Begin Evaluation
          </a>
        </p>
        <p><small>This is a one-time link. Do not share it.</small></p>
      `,
        });
    }
}
