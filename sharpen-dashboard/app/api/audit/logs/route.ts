import { NextResponse } from 'next/server';
import { getAllAuditLogs } from '@/services/audit-service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const logs = getAllAuditLogs();
    return NextResponse.json({ success: true, logs });
  } catch (error) {
    console.error("[Audit Logs API] Failure:", error);
    return NextResponse.json({ error: "Failed to retrieve audit trail." }, { status: 500 });
  }
}
