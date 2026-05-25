import { NextResponse } from 'next/server';
import { wisdomService } from '@/lib/knowledge/wisdomService';

export const dynamic = 'force-dynamic';

/**
 * Wisdom API: Exposes learned healing patterns to the Cortex HUD.
 */
export async function GET() {
  try {
    const patterns = wisdomService.getPatterns();
    return NextResponse.json({
      success: true,
      patterns: patterns.sort((a, b) => b.occurrences - a.occurrences)
    });
  } catch (error) {
    console.error("[Wisdom API] Critical failure:", error);
    return NextResponse.json({ success: false, error: "Memory retrieval failed." }, { status: 500 });
  }
}
