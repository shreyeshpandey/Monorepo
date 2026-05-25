import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GitHub Workflows Fetch API
 * Retrieves a list of available GitHub Actions workflows for the configured repository.
 */

export async function GET() {
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const OWNER = process.env.GITHUB_OWNER;
  const REPO = process.env.GITHUB_REPO;

  console.log('[GitHub] Fetching workflows...');

  if (!GITHUB_TOKEN || !OWNER || !REPO) {
    console.warn('[GitHub] Missing configuration (TOKEN, OWNER, or REPO)');
    return NextResponse.json(
      { error: 'GitHub configuration is missing' },
      { status: 500 }
    );
  }

  try {
    const url = `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows`;
    
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'TestMagic-App'
      },
      next: { revalidate: 0 } // Ensure fresh data
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('[GitHub] API Error:', errorData);
      return NextResponse.json(
        { error: 'Failed to fetch workflows from GitHub', details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    const workflows = (data.workflows || []).map((w: any) => ({
      id: w.id,
      name: w.name,
      path: w.path
    }));

    console.log(`[GitHub] Found ${workflows.length} workflows`);

    return NextResponse.json(workflows);
  } catch (error) {
    console.error('[GitHub] Unexpected Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
