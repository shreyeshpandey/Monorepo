import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './audit-log.entity';

export interface AuditEntry {
    actorId?: string;
    actorType: 'user' | 'system' | 'api';
    action: string;
    resourceId?: string;
    resourceType?: string;
    ipAddress?: string;
    userAgent?: string;
    metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
    constructor(
        @InjectRepository(AuditLog)
        private auditRepo: Repository<AuditLog>,
    ) { }

    async log(entry: AuditEntry): Promise<void> {
        const record = this.auditRepo.create({
            actorId: entry.actorId,
            actorType: entry.actorType,
            action: entry.action,
            resourceId: entry.resourceId,
            resourceType: entry.resourceType,
            ipAddress: entry.ipAddress,
            userAgent: entry.userAgent,
            metadata: entry.metadata ?? {},
        });
        await this.auditRepo.save(record);
    }
}
