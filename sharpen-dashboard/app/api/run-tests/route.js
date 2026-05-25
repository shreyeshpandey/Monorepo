import { runService } from '@/services/run-service';

export const dynamic = 'force-dynamic';

/**
 * Legacy Run-Tests API (Shim for the Command Center Demo)
 * 
 * This restores the "Interactive Demo" on the Landing Page by streaming 
 * live Playwright logs directly to the browser.
 */
export async function POST(request) {
  const body = await request.json();
  const query = body.query || "Automated Discovery";
  const sync = body.sync || "broadcast";
  const requirement = body.requirement;
  
  // 1. Start the mission tracking
  const run = await runService.startRun(`Command Center: ${query}`, 'system');

  // 2. Setup the SSE Stream
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const telemetry = runService.subscribeToRun(run.id, run.name, 'system', sync, body.selected, requirement);

      try {
        for await (const event of telemetry) {
          // Format as SSE
          const data = `data: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(data));
        }
      } catch (err) {
        console.error("[Run-Tests Shim] Stream Error:", err);
      } finally {
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
