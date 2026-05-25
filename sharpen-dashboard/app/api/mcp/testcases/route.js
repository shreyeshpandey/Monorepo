import { NextResponse } from 'next/server';
import { getAdapter } from '@/lib/adapters/adapterFactory';

export const dynamic = 'force-dynamic';

/**
 * MCP Unified Discovery API
 * 
 * GET /api/mcp/testcases?provider=zephyr
 * Exposes standardized test case models from any configured provider.
 */
export async function GET(request) {
  console.log("[MCP API] called: testcases");

  try {
    const { searchParams } = new URL(request.url);
    const provider = searchParams.get('provider') || 'zephyr';

    console.log(`[MCP API] Using provider: ${provider}`);

    // Get selected adapter from factory
    const adapter = getAdapter(provider);
    
    // Fetch and return universal models
    const testCases = await adapter.getTestCases();

    return NextResponse.json({
      success: true,
      provider,
      count: testCases.length,
      testCases
    });
  } catch (error) {
    console.error("[MCP API] Discovery Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch test cases from the specified provider." 
    }, { status: 500 });
  }
}
