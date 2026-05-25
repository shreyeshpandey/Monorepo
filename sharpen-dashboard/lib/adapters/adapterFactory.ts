/**
 * MCP Adapter Interface (Universal)
 */
export interface MCPAdapter {
  getTestCases(): Promise<any[]>;
  testConnection(): Promise<{ success: boolean; message: string }>;
  publishResults?(executionData: any): Promise<{ success: boolean }>;
  publishHealEvent?(healData: any): Promise<{ success: boolean }>;
  publishCriticalFailure?(failureData: any): Promise<{ success: boolean }>;
}

import * as zephyrAdapter from './zephyrAdapter';
import * as adoAdapter from './adoAdapter';
import * as jiraAdapter from './jiraAdapter';
import * as slackAdapter from './slackAdapter';
import * as webhookAdapter from './webhookAdapter';

const adapters: Record<string, any> = {
  zephyr: zephyrAdapter,
  ado: adoAdapter,
  jira: jiraAdapter,
  slack: slackAdapter,
  webhook: webhookAdapter
};

/**
 * Returns the appropriate adapter based on the provider string.
 */
export function getAdapter(provider = 'zephyr'): MCPAdapter {
  const normalizedProvider = (provider || '').toLowerCase();
  
  if (adapters[normalizedProvider]) {
    return adapters[normalizedProvider] as MCPAdapter;
  }

  return adapters.zephyr as MCPAdapter;
}

/**
 * Broadcasts final mission results to all active, healthy adapters.
 */
export async function broadcastResults(executionData: any) {
  console.log("[AdapterFactory] Igniting Universal Results Broadcast...");
  const results: Record<string, any> = {};
  
  for (const [name, adapter] of Object.entries(adapters)) {
    if (adapter.publishResults) {
      try {
        results[name] = await adapter.publishResults(executionData);
      } catch (err) {
        console.error(`[AdapterFactory] Broadcast failed for ${name}:`, err);
        results[name] = { success: false, message: "Dispatcher Fault" };
      }
    }
  }
  return results;
}

/**
 * Broadcasts a discrete healing event to all relevant social adapters (e.g. Slack).
 */
export async function broadcastHealEvent(healData: any) {
  console.log(`[AdapterFactory] Broadcasting Neural Heal for ${healData.testName}...`);
  for (const [name, adapter] of Object.entries(adapters)) {
    if (adapter.publishHealEvent) {
      try {
        await adapter.publishHealEvent(healData);
      } catch (err) {
        console.error(`[AdapterFactory] Heal broadcast failed for ${name}:`, err);
      }
    }
  }
}

/**
 * Broadcasts a high-priority critical failure alert to all relevant social adapters.
 */
export async function broadcastCriticalFailure(failureData: any) {
  console.log(`[AdapterFactory] CRITICAL BROADCAST: ${failureData.testName}...`);
  for (const [name, adapter] of Object.entries(adapters)) {
    if (adapter.publishCriticalFailure) {
      try {
        await adapter.publishCriticalFailure(failureData);
      } catch (err) {
        console.error(`[AdapterFactory] Critical broadcast failed for ${name}:`, err);
      }
    }
  }
}

/**
 * Global Handshake: Tests connectivity for all registered adapters.
 */
export async function runGlobalHandshake() {
  const results: Record<string, any> = {};
  for (const [name, adapter] of Object.entries(adapters)) {
    try {
      results[name] = await (adapter as any).testConnection();
    } catch (err) {
      results[name] = { success: false, message: "Adapter Fault" };
    }
  }
  return results;
}
