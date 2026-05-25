import { NextResponse } from 'next/server';
import { logAuditEvent } from '@/services/audit-service';

export async function POST(request: Request) {
  try {
    const { testName, action } = await request.json(); // action: 'CERTIFY' | 'REJECT'
    
    if (!testName || !action) {
      return NextResponse.json({ error: "Test name and action are required." }, { status: 400 });
    }

    logAuditEvent({
      type: 'BASELINE_CERTIFIED',
      entityId: testName,
      message: `Auditor ${action === 'CERTIFY' ? 'sanctioned' : 'rejected'} optical baseline for: ${testName}`,
      actor: 'Human'
    });

    return NextResponse.json({ 
      success: true, 
      message: `Optical baseline ${action === 'CERTIFY' ? 'certified' : 'rejected'}.`
    });
  } catch (error) {
    console.error("[Certify API] Failure:", error);
    return NextResponse.json({ error: "Internal server error during certification." }, { status: 500 });
  }
}
