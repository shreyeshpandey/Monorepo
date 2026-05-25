import { NextResponse } from 'next/server';
import { runService } from '@/services/run-service';

export const dynamic = 'force-dynamic';

/**
 * MCP Standardized Execution API
 * 
 * Refactored to leverage the centralized runService, ensuring 
 * consistency between UI-driven and API-driven automation.
 */
export async function POST(request) {
  console.log("[MCP API] called: run");

  try {
    const body = await request.json();
    const provider = body.provider || 'zephyr';
    const name = body.name || "MCP Automated Journey";

    // 1. Initialize the run record
    const run = await runService.startRun(name, provider);

    // 2. Start execution (Non-blocking for this synchronous JSON endpoint)
    // In a real system, we might return a status polling URL
    const telemetry = runService.subscribeToRun(run.id, run.name, provider);
    
    // For this specific API, we wait for completion to return a summarized record
    // but in a fully agentic flow, this would be an asnyc task handle.
    let finalState = "executing";
    for await (const event of telemetry) {
      finalState = event.state;
    }

    return NextResponse.json({
      success: true,
      runId: run.id,
      finalState,
      message: `Journey ${run.id} has reached state: ${finalState}`
    });

  } catch (error) {
    console.error("[MCP API] Run Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Failed to initiate test execution." 
    }, { status: 500 });
  }
}
