import { NextResponse } from 'next/server';
import { getAllExecutions } from '@/lib/history/historyService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const executions = getAllExecutions();
    
    let totalRecoveries = 0;
    let totalUnits = 0;
    let totalPassed = 0;
    let totalFailed = 0;

    executions.forEach(ex => {
      totalRecoveries += ex.summary?.recovered || 0;
      totalUnits += ex.summary?.total || 0;
      totalPassed += ex.summary?.passed || 0;
      totalFailed += ex.summary?.failed || 0;
    });

    // ROI Coefficients
    const HRS_PER_RECOVERY = 0.5; // 30 mins saved per AI recovery
    const HRS_PER_MANUAL_TEST = 0.1; // 6 mins saved per automated test vs manual
    const HOURLY_RATE = 85; // Average enterprise QA hourly rate

    const humanHoursSaved = (totalRecoveries * HRS_PER_RECOVERY) + (totalPassed * HRS_PER_MANUAL_TEST);
    const financialSavings = humanHoursSaved * HOURLY_RATE;
    const stabilityMomentum = totalUnits > 0 ? ((totalPassed + totalRecoveries) / totalUnits) * 100 : 100;

    // Monthly trends (mocked for demo based on recent history)
    const trends = [
      { month: 'Jan', savings: financialSavings * 0.7 },
      { month: 'Feb', savings: financialSavings * 0.85 },
      { month: 'Mar', savings: financialSavings }
    ];

    return NextResponse.json({
      success: true,
      metrics: {
        humanHoursSaved: humanHoursSaved.toFixed(1),
        financialSavings: financialSavings.toLocaleString(),
        stabilityMomentum: stabilityMomentum.toFixed(1),
        efficiencyGain: "+24%",
        totalRecoveries,
        totalMissions: executions.length
      },
      trends
    });
  } catch (error) {
    console.error("[ROI API] Failure:", error);
    return NextResponse.json({ error: "Failed to calculate ROI metrics." }, { status: 500 });
  }
}
