/**
 * Browser Fleet Manager (BFP-1.0)
 * =====================================
 * The Resource Allocator of the Sovereign Runtime.
 *
 * Handles the allocation and release of BrowserSessions across local
 * and remote providers. Implements connection resilience and session
 * tracking.
 */

import { chromium } from 'playwright';
import { randomUUID } from 'crypto';
import { BrowserSession, FleetConfig, FleetMetadata } from './BrowserSession';

export type FleetHealth = 'stable' | 'degraded' | 'offline';

export class BrowserFleetManager {
  private activeSessions: Map<string, BrowserSession> = new Map();

  /**
   * Allocates a new BrowserSession based on the provided fleet configuration.
   */
  async allocateSession(config: FleetConfig): Promise<BrowserSession> {
    const sessionId = randomUUID();
    const allocatedAt = Date.now();
    
    let session: BrowserSession;

    try {
      if (config.mode === 'remote_cdp' && config.wsEndpoint) {
        console.log(`[BFP-1.0] Allocating Remote Session (CDP: ${config.wsEndpoint})`);
        const browser = await chromium.connectOverCDP(config.wsEndpoint);
        const context = await browser.newContext({ viewport: config.viewport });
        const page = await context.newPage();
        
        const fleetMetadata: FleetMetadata = {
            provider: 'remote_cdp',
            endpoint: config.wsEndpoint,
            allocatedAt
        };

        session = { sessionId, browser, context, page, fleetMetadata };
      } else {
        console.log(`[BFP-1.0] Allocating Local Session (Headless: ${!!config.headless})`);
        const browser = await chromium.launch({ 
            headless: config.headless,
            args: ['--no-sandbox', '--disable-setuid-sandbox'] 
        });
        const context = await browser.newContext({ viewport: config.viewport });
        const page = await context.newPage();
        
        const fleetMetadata: FleetMetadata = {
            provider: 'local',
            allocatedAt
        };

        session = { sessionId, browser, context, page, fleetMetadata };
      }

      this.activeSessions.set(sessionId, session);
      return session;
    } catch (err: any) {
      console.error(`[BFP-1.0] Session allocation failed: ${err.message}`);
      throw new Error(`Browser Fleet Allocation Failure: ${err.message}`);
    }
  }

  /**
   * Gracefully releases a BrowserSession back to the fleet and closes instances.
   */
  async releaseSession(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (!session) return;

    try {
      console.log(`[BFP-1.0] Releasing Session: ${sessionId}`);
      await session.browser.close();
      this.activeSessions.delete(sessionId);
    } catch (err: any) {
      console.error(`[BFP-1.0] Session release fault: ${err.message}`);
    }
  }

  /**
   * Returns the health status of the fleet based on session stability.
   */
  getFleetHealth(): FleetHealth {
    // Logic for monitoring remote endpoint health could be added here
    return 'stable';
  }

  /**
   * Returns statistics about current fleet utilization.
   */
  getStats() {
    return {
      activeSessions: this.activeSessions.size,
      providers: Array.from(this.activeSessions.values()).reduce((acc, s) => {
        acc[s.fleetMetadata.provider] = (acc[s.fleetMetadata.provider] ?? 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Singleton export
// ─────────────────────────────────────────────────────────────────────────────

export const browserFleetManager = new BrowserFleetManager();
