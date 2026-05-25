import { NextResponse } from 'next/server';
import { visualService } from '@/lib/visual/visualService';

/**
 * Baseline Promotion Gateway: Updates the golden state of an optical unit.
 */
export async function POST(request) {
  try {
    const { unitId, actualUrl } = await request.json();

    if (!unitId || !actualUrl) {
      return NextResponse.json({ success: false, error: "Missing identity metadata." }, { status: 400 });
    }

    const success = visualService.promoteToBaseline(unitId, actualUrl);

    if (success) {
      console.log(`[Visual] Baseline promoted for ${unitId}: ${actualUrl}`);
      return NextResponse.json({ success: true, message: "Golden state synchronized." });
    } else {
      return NextResponse.json({ success: false, error: "Failed to locate optical source." }, { status: 404 });
    }
  } catch (error) {
    console.error("[Visual API] Promotion failure:", error);
    return NextResponse.json({ success: false, error: "Internal orchestration fault." }, { status: 500 });
  }
}
