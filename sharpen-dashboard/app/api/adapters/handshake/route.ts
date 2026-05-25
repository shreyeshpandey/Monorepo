import { NextResponse } from 'next/server';
import { runGlobalHandshake } from '@/lib/adapters/adapterFactory';

/**
 * Adapter Handshake API
 * 
 * Performs a live connectivity audit across all registered MCP providers.
 */
export async function GET() {
  try {
    const results = await runGlobalHandshake();
    return NextResponse.json({ success: true, adapters: results });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Handshake Failed' }, { status: 500 });
  }
}
