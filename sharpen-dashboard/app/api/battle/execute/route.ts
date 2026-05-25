import { NextRequest } from "next/server";
import { SovereignEngine } from "@/lib/automation/sovereign-engine";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const targetUrl = searchParams.get("url") || "https://app.studysharpen.com/";
  const requirement = searchParams.get("requirement") || "General observation";

  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      const runner = new SovereignEngine(requirement, targetUrl);
      runner.onEvent = sendEvent;
      
      try {
        await runner.execute();
      } catch (error: any) {
        sendEvent({
          level: "critical",
          message: "MISSION ABORTED: Engine Failure",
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
