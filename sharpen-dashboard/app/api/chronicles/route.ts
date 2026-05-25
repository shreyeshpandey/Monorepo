import { NextResponse } from "next/server";
import { AuditService } from "@/lib/automation/audit-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const audit = new AuditService();
    const chronicles = await audit.listChronicles();
    return NextResponse.json(chronicles);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
