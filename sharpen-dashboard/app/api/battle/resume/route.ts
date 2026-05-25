import { NextRequest } from "next/server";
import { SovereignEngine } from "@/lib/automation/sovereign-engine";
import { AuditService } from "@/lib/automation/audit-service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const missionId = searchParams.get("id");

  if (!missionId) {
    return new Response("Mission ID required", { status: 400 });
  }

  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      // Retrieve existing chronicle for context
      const audit = new AuditService();
      const chronicle = await audit.getChronicle(missionId);
      
      if (!chronicle) {
        sendEvent({
          level: "critical",
          message: "RESUME FAILED: Chronicle not found",
          timestamp: new Date().toLocaleTimeString(),
        });
        controller.close();
        return;
      }

      const runner = new SovereignEngine(chronicle.requirement, chronicle.url, missionId);
      runner.onEvent = sendEvent;
      
      try {
        await runner.resume(missionId);
      } catch (error: any) {
        sendEvent({
          level: "critical",
          message: "RESUME ABORTED: Re-entry Failure",
          subtext: error?.message || "Unknown error",
          timestamp: new Date().toLocaleTimeString(),
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
