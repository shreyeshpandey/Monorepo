import { NextResponse } from 'next/server';
import { IntelligenceService } from '@/services/intelligence-service';

export const dynamic = 'force-dynamic';

/**
 * MCP Test Case Generation API
 * 
 * GET /api/mcp/generate-testcases (Health Check)
 * POST /api/mcp/generate-testcases
 * Body: { requirement: "..." }
 */
export async function GET() {
  return NextResponse.json({ success: true, message: "MCP Generation API is alive." });
}

export async function POST(request) {
  console.log("[MCP API] Generating test cases via MCP API...");

  try {
    const body = await request.json();
    const { requirement } = body;

    if (!requirement) {
      return NextResponse.json({ 
        success: false, 
        message: "Requirement text is required." 
      }, { status: 400 });
    }

    // Call the parser to synthesize test cases
    const testCases = await IntelligenceService.generateTestCasesFromRequirement(requirement);

    return NextResponse.json({
      success: true,
      count: testCases.length,
      testCases
    });

  } catch (error) {
    console.error("[MCP API] Generation Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Failed to generate test cases." 
    }, { status: 500 });
  }
}
