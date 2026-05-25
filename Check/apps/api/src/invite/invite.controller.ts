import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InviteService } from './invite.service';
import { IsEmail, IsUUID, IsString } from 'class-validator';

class CreateInviteDto {
    @IsUUID()
    companyId: string;

    @IsUUID()
    simulationTrackId: string;

    @IsEmail()
    candidateEmail: string;
}

class AcceptInviteDto {
    @IsString()
    token: string;
}

@ApiTags('Invitations')
@ApiBearerAuth()
@Controller('invitations')
export class InviteController {
    constructor(private readonly inviteService: InviteService) { }

    /**
     * POST /invitations
     * Company admin creates an invite for a candidate.
     * Sends a one-time invite email.
     */
    @Post()
    @ApiOperation({ summary: 'Send an invite to a candidate' })
    async createInvite(
        @Body() dto: CreateInviteDto,
        // @CurrentUser() user: AuthUser  — add when auth guard is wired
    ) {
        await this.inviteService.createInvite(dto, 'system'); // replace 'system' with actual userId
        return { message: 'Invitation sent' };
    }

    /**
     * POST /invitations/accept
     * Candidate submits their one-time token from the email link.
     * Returns the invitation so the workspace can start sesison creation.
     */
    @Post('accept')
    @ApiOperation({ summary: 'Accept an invitation using the one-time token' })
    async acceptInvite(@Body() dto: AcceptInviteDto) {
        const invitation = await this.inviteService.acceptInvite(dto.token);
        return {
            invitationId: invitation.id,
            simulationTrackId: invitation.simulationTrackId,
            candidateEmail: invitation.candidateEmail,
        };
    }
}
