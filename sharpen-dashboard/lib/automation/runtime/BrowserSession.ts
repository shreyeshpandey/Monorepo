/**
 * Browser Fleet Protocol (BFP-1.0)
 * =====================================
 * The Session Identity Contract for the Distributed Browser Fleet.
 *
 * Defines the BrowserSession interface and associated metadata
 * required for pooled browser orchestration.
 */

import { Browser, BrowserContext, Page } from 'playwright';

export interface FleetMetadata {
  provider: 'local' | 'remote_cdp' | 'browserless' | 'lambda';
  region?: string;
  workerId?: string;
  endpoint?: string;
  allocatedAt: number;
}

export interface BrowserSession {
  /** Unique session identifier within the fleet. */
  sessionId: string;
  /** Linkage to the underlying Playwright Browser instance. */
  browser: Browser;
  /** The specific context for this session (isolated cookies/storage). */
  context: BrowserContext;
  /** The primary execution page for the session. */
  page: Page;
  /** Metadata about the fleet provider that allocated this session. */
  fleetMetadata: FleetMetadata;
}

export interface FleetConfig {
  mode: 'local' | 'remote_cdp';
  wsEndpoint?: string;
  headless?: boolean;
  viewport?: { width: number; height: number };
}
