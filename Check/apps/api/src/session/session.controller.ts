import {
    Controller, Post, Get, Param, Body, UseGuards, Req,
    HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SessionService } from './session.service';
import { IsArray, IsString, ArrayNotEmpty } from 'class-validator';

class ExecCommandDto {
    @IsArray()
    @ArrayNotEmpty()
    command: string[];
}

@ApiTags('Sessions')
@ApiBearerAuth()
@Controller('sessions')
export class SessionController {
    constructor(private readonly sessionService: SessionService) { }

    /**
     * POST /sessions
     * Creates a new candidate session from an accepted invitation.
     * Called when the candidate clicks the invite link and accepts.
     */
    @Post()
    @ApiOperation({ summary: 'Create a session from an accepted invitation' })
    async createSession(@Body('invitationId') invitationId: string) {
        const session = await this.sessionService.createSession(invitationId);
        return {
            sessionId: session.id,
            status: session.status,
            startedAt: session.startedAt,
            timeLimitMinutes: session.timeLimitMinutes,
        };
    }

    /**
     * GET /sessions/:id
     * Returns current session status. Polled by the workspace UI timer.
     */
    @Get(':id')
    @ApiOperation({ summary: 'Get session status' })
    async getSession(@Param('id') id: string) {
        const session = await this.sessionService.getSession(id);
        return {
            sessionId: session.id,
            status: session.status,
            startedAt: session.startedAt,
            timeLimitMinutes: session.timeLimitMinutes,
            simulationTitle: session.simulationTrack?.title,
        };
    }

    /**
     * POST /sessions/:id/submit
     * Called when the candidate hits the Submit button or timer expires.
     * Triggers teardown + scoring pipeline.
     */
    @Post(':id/submit')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Submit a session and trigger scoring' })
    async submitSession(@Param('id') id: string) {
        await this.sessionService.submitSession(id);
        return { message: 'Session submitted. Scoring in progress.' };
    }

    /**
     * POST /sessions/:id/exec
     * Executes a terminal command in the candidate's container.
     * Output streams via WebSocket. This returns the exit code only.
     */
    @Post(':id/exec')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Execute a command in the candidate workspace container' })
    async execCommand(
        @Param('id') id: string,
        @Body() dto: ExecCommandDto,
    ) {
        const result = await this.sessionService.execCommand(id, dto.command);
        return result;
    }
}
