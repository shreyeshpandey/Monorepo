import { NextResponse } from 'next/server';
import { patternService } from '@/services/pattern-service';
import { recommendationService } from '@/services/recommendation-service';

export const dynamic = 'force-dynamic';

/**
 * MCP Failure Insights API
 * 
 * Refactored to use the centralized Enterprise Services Layer.
 */
export async function GET() {
  console.log("[Insights API] Generating actionable failure insights...");

  try {
    // 1. Core Pattern Synthesis
    const patterns = patternService.analyzePatterns("all");

    // 2. Transform raw patterns into actionable recommendations
    const recommendations = recommendationService.generateRecommendations(patterns);

    console.log(`[Insights API] Success. Synthesized ${recommendations.length} actionable insights.`);

    return NextResponse.json({
      success: true,
      count: recommendations.length,
      insights: recommendations
    });

  } catch (error) {
    console.error("[Insights API] Actionable Analysis Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Failed to generate actionable insights." 
    }, { status: 500 });
  }
}
