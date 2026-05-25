import { NextResponse } from 'next/server';
import { getExecutionById } from '@/lib/history/historyService';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    console.log(`[API] Fetching execution details for: ${id}`);
    
    // Use the core history service (MCP standard)
    const execution = getExecutionById(id);

    if (!execution) {
      return NextResponse.json({ error: 'Execution not found' }, { status: 404 });
    }

    // historyService returns the full run object including results
    return NextResponse.json(execution, { status: 200 });
  } catch (error) {
    console.error("[API] Failed to retrieve execution details:", error);
    return NextResponse.json(
      { error: 'Failed to retrieve execution details', details: String(error) },
      { status: 500 }
    );
  }
}
