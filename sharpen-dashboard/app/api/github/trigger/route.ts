import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GitHub Workflow Trigger API
 * Dispatches a manual trigger (workflow_dispatch) for the specified GitHub Action.
 */

export async function POST(request: Request) {
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const OWNER = process.env.GITHUB_OWNER;
  const REPO = process.env.GITHUB_REPO;

  try {
    const { workflowId } = await request.json();

    if (!GITHUB_TOKEN || !OWNER || !REPO) {
      console.warn('[GitHub] Missing configuration for trigger');
      return NextResponse.json(
        { error: 'GitHub configuration is missing' },
        { status: 500 }
      );
    }

    if (!workflowId) {
      return NextResponse.json(
        { error: 'Workflow ID is required' },
        { status: 400 }
      );
    }

    console.log(`[GitHub] Triggering workflow: ${workflowId}...`);

    const url = `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${workflowId}/dispatches`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'TestMagic-App',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ref: 'main' // Trigger from the main branch by default
      })
    });

    if (!response.ok) {
      // Note: A 204 No Content is the expected success status from GitHub
      const errorData = await response.json().catch(() => ({ message: response.statusText }));
      console.error('[GitHub] Trigger Error:', errorData);
      return NextResponse.json(
        { error: 'Failed to trigger workflow', details: errorData },
        { status: response.status }
      );
    }

    console.log('[GitHub] Workflow triggered successfully');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[GitHub] Unexpected Trigger Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
