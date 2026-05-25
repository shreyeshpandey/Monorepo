import { NextRequest, NextResponse } from 'next/server';
import { reconService } from '@/services/recon-service';

/**
 * Recon Compare API
 * 
 * Performs behavioral reconciliation between two execution journeys.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const runIdA = searchParams.get('a');
  const runIdB = searchParams.get('b');

  if (!runIdA || !runIdB) {
    return NextResponse.json({ success: false, error: 'Both a and b run IDs are required' }, { status: 400 });
  }

  try {
    const deltas = await reconService.compareRuns(runIdA, runIdB);
    return NextResponse.json({ success: true, deltas });
  } catch (error) {
    console.error(`[ReconAPI] Comparison failed:`, error);
    return NextResponse.json({ success: false, error: 'Reconciliation Fault' }, { status: 500 });
  }
}
