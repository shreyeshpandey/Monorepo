import { NextResponse } from 'next/server';
import { getExecutionTrends, getFlakyTests, getAllExecutions } from '@/lib/history/historyService';

export const dynamic = 'force-dynamic';

/**
 * Pulse API: Aggregates systemic reliability metrics for the Analytics HUD.
 */
export async function GET() {
  try {
    const trends = getExecutionTrends();
    const flakiness = getFlakyTests();
    const executions = getAllExecutions();

    // Calculate High-Level Pulse Stats
    const totalMissions = executions.length;
    const totalTests = executions.reduce((sum, e) => sum + (e.summary?.total || 0), 0);
    const passedTests = executions.reduce((sum, e) => sum + (e.summary?.passed || 0), 0);
    const recoveredTests = executions.reduce((sum, e) => sum + (e.summary?.recovered || 0), 0);

    const globalPassRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;
    const recoveryRate = totalTests > 0 ? (recoveredTests / totalTests) * 100 : 0;

    // Filter Top 5 Most Inconsistent Units (Cortex Stability Index)
    const topFlaky = flakiness
      .filter(t => t.totalRuns > 1 && t.failureRate > 0)
      .sort((a, b) => b.failureRate - a.failureRate)
      .slice(0, 5);

    // Extract Recent Optical Drift Events
    const opticalDrifts = executions
      .flatMap(e => (e.results || []).map(r => ({ ...r, runId: e.id, timestamp: e.timestamp })))
      .filter(r => r.visualDrift)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 4);

    return NextResponse.json({
      success: true,
      stats: {
        totalMissions,
        globalPassRate: parseFloat(globalPassRate.toFixed(1)),
        recoveryRate: parseFloat(recoveryRate.toFixed(1)),
        flakyCount: flakiness.filter(t => t.flaky).length,
        visualDriftRate: totalTests > 0 ? parseFloat((opticalDrifts.length / totalTests * 100).toFixed(1)) : 0,
        healedCount: recoveredTests
      },
      trends,
      topFlaky,
      opticalDrifts
    });
  } catch (error) {
    console.error("[Pulse API] Critical Analytics Failure:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to synchronize systemic telemetry." 
    }, { status: 500 });
  }
}
