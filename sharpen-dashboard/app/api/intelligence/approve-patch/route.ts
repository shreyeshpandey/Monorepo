import { NextResponse } from 'next/server';
import { approvePatch } from '@/services/patch-service';
import { logAuditEvent } from '@/services/audit-service';

export async function POST(request: Request) {
  try {
    const { testName } = await request.json();
    
    if (!testName) {
      return NextResponse.json({ error: "Test name is required." }, { status: 400 });
    }

    const patch = approvePatch(testName);

    logAuditEvent({
      type: 'PATCH_APPROVED',
      entityId: testName,
      message: `Auditor sanctioned stabilization patch for cluster: ${testName}`,
      actor: 'Human'
    });

    return NextResponse.json({ 
      success: true, 
      message: "Patch sanctioned and committed to stability index.",
      patch 
    });
  } catch (error) {
    console.error("[Approve Patch API] Failure:", error);
    return NextResponse.json({ error: "Internal server error during patch approval." }, { status: 500 });
  }
}
