import { NextResponse } from 'next/server';
import { getFlakyTests } from '@/lib/history/historyService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const flakyTests = getFlakyTests();
    // Return the flaky tests sorted by failureRate descending
    return NextResponse.json(flakyTests.sort((a, b) => b.failureRate - a.failureRate));
  } catch (error) {
    console.error("[Flaky Tests API] Critical failure:", error);
    return NextResponse.json({ error: "Failed to retrieve intelligence data." }, { status: 500 });
  }
}
