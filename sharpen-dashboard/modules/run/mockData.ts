import { Run, Failure, Pattern, Recommendation } from "@/lib/types/run";

/**
 * Mock Data for autonomous "Run Journey" testing.
 * Representing an enterprise scenario for authentication pipeline verification.
 */

export const mockRunData: Run = {
  id: "RUN-9921-X4",
  name: "Auth Pipeline Verification",
  source: "manual",
  state: "executing",
  createdAt: new Date().toISOString(),
  duration: "4m 12s",
  passRate: 98.4,
  steps: [
    { id: 's1', label: 'Agent Handshake', status: 'success', timestamp: '10:00:01' },
    { id: 's2', label: 'Dependency Graph Resolver', status: 'success', timestamp: '10:00:05' },
    { id: 's3', label: 'Multi-Scenario Injection', status: 'success', timestamp: '10:00:12' },
    { id: 's4', label: 'Autonomous Execution', status: 'active', timestamp: '10:00:15' },
    { id: 's5', label: 'Intelligence Synthesis', status: 'pending' },
    { id: 's6', label: 'Actionable Reporting', status: 'pending' },
  ]
};

export const mockFailures: Failure[] = [
  { 
    id: 'f1', 
    testName: 'Login Validation | Negative Flow', 
    error: 'Timeout: Button[role="submit"] not found within 30000ms. DOM likely transitioned before interaction.', 
    timestamp: '10:04:12',
    logs: [
      "[INFO] Navigating to /login",
      "[DEBUG] Waiting for locator('button[role=\"submit\"]')",
      "[ERROR] Global timeout exceeded (30000ms)"
    ]
  },
  {
    id: 'f2',
    testName: 'Session Persistence | Edge Case',
    error: 'Cookie "session_id" was cleared during background browser sync.',
    timestamp: '10:05:45'
  }
];

export const mockPatterns: Pattern[] = [
  { 
    id: 'P-101',
    testName: 'Login Validation', 
    issue: 'Synchronization Race Condition', 
    occurrences: 14,
    recommendation: 'Implement role-based waiting with higher polling frequency.'
  },
  { 
    id: 'P-102',
    testName: 'General UI', 
    issue: 'Selector Drift (DOM Change)', 
    occurrences: 8,
    recommendation: 'Update data-testid for the primary action button to reflect the new DOM structure.'
  }
];

export const mockRecommendations: Recommendation[] = [
  { 
    testName: 'Login Validation', 
    issue: 'Locator Instability',
    recommendation: 'Replace brittle CSS selector with getByRole("button", { name: "Submit" })', 
    priority: 'high' 
  },
  { 
    testName: 'Session Persistence', 
    issue: 'State Conflict',
    recommendation: 'Verify service worker cache-invalidation logic.', 
    priority: 'medium' 
  }
];
