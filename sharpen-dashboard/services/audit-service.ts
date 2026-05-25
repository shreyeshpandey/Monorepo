import fs from 'fs';
import path from 'path';

const AUDIT_PATH = path.join(process.cwd(), 'data', 'audit_logs.json');

export interface AuditEvent {
  id: string;
  type: 
    | 'PATCH_APPROVED' 
    | 'MISSION_STARTED' 
    | 'MISSION_COMPLETED' 
    | 'BRIEFING_EXPORTED' 
    | 'BASELINE_CERTIFIED'
    | 'COGNITIVE_RECALL'
    | 'TOKEN_THRESHOLD'
    | 'HEAL_FAILED'
    | 'USER_OVERRIDE';
  entityId: string; // runId, testName, etc.
  message: string;
  timestamp: string;
  actor: 'System' | 'Human';
}

function ensureDirectory() {
  const dir = path.dirname(AUDIT_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getAllAuditLogs(): AuditEvent[] {
  if (!fs.existsSync(AUDIT_PATH)) return [];
  try {
    const data = fs.readFileSync(AUDIT_PATH, 'utf8');
    const logs = JSON.parse(data);
    return logs.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch (e) {
    return [];
  }
}

export function logAuditEvent(event: Omit<AuditEvent, 'id' | 'timestamp'>) {
  ensureDirectory();
  const logs = getAllAuditLogs();
  const newEvent: AuditEvent = {
    id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toISOString(),
    ...event
  };
  logs.unshift(newEvent);
  fs.writeFileSync(AUDIT_PATH, JSON.stringify(logs, null, 2));
  return newEvent;
}
