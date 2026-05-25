import { NextResponse } from 'next/server';
import { AIService } from '@/services/ai-service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { error, logs, stepName } = body;

    if (!error || !Array.isArray(logs)) {
      return NextResponse.json(
        { error: "Invalid payload format. Expected 'error' string and 'logs' array." },
        { status: 400 }
      );
    }

    const analysis = await AIService.analyzeFailure({
      error,
      logs,
      testName: stepName || "Manual Analysis"
    });

    return NextResponse.json(analysis);
    
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: "Internal Server Error", details: errorMessage },
      { status: 500 }
    );
  }
}
