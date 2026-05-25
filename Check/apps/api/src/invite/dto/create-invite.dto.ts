import { IsEmail, IsUUID } from 'class-validator';

export class CreateInviteDto {
    @IsUUID()
    companyId: string;

    @IsUUID()
    simulationTrackId: string;

    @IsEmail()
    candidateEmail: string;
}
