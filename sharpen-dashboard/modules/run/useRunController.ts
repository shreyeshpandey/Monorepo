"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  RunState, 
  RunEventPayload,
  Pattern,
  Recommendation,
  LogEntry
} from "@/lib/types/run";
import { useRunStore } from "@/lib/stores/run-store";

/**
 * useRunController: The Orchestration Hub for the TestMagic ecosystem.
 * 
 * Version 2.0 (Network Orchestration):
 * 1. ZERO business logic leakage (NO server-side service imports).
 * 2. Consumes real-time telemetry via Network Streams (SSE).
 * 3. Fetches deep diagnostics via API endpoints on completion.
 */
export function useRunController(runId: string) {
  const [state, setState] = useState<RunState>("idle");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  
  const { setActiveRun, setRunState, selectContext } = useRunStore();

  // 1. Event Dispatcher & Side-Effect Handler
  const handleRunEvent = useCallback((event: any) => {
    // Handle State Changes
    if (event.state) {
      console.log(`[Controller] State Change: ${event.state} for ${event.runId}`);
      setState(event.state);
      setRunState(event.state);
      setActiveRun(event.runId, event.state);
    }
    
    // Handle Logs
    if (event.type === 'log') {
      setLogs(prev => [...prev, {
        timestamp: event.timestamp || new Date().toISOString(),
        type: event.logType || 'info',
        message: event.message
      }]);
    }
    
    // Side Effect: RUN_CRITICAL logic
    if (event.state === 'critical' && event.failureId) {
      selectContext({ 
        id: event.failureId, 
        testName: 'Autonomous Pipeline Handshake', 
        error: 'Systemic Selector Drift Detected in Provisioning Phase' 
      });
    }
  }, [setActiveRun, setRunState, selectContext]);

  // 2. Fetch Diagnostics (Patterns & Recommendations)
  const fetchDiagnostics = useCallback(async () => {
    try {
      const response = await fetch('/api/mcp/insights');
      const data = await response.json();
      if (data.success) {
        setRecommendations(data.insights || []);
        // In a real system, patterns would also be fetched here
        setPatterns([
          { id: 'P-101', testName: 'Auth Discovery', issue: 'Selector Drift', occurrences: 12 }
        ]);
      }
    } catch (err) {
      console.error("[Controller] Failed to fetch diagnostics:", err);
    }
  }, []);

  // 3. Execution Symphony (Network Based)
  useEffect(() => {
    if (!runId) return;

    let isOrchestrating = true;
    const orchestrateRun = async () => {
      try {
        // Extract selected IDs, Sync Policy, and Requirement from URL
        const params = new URLSearchParams(window.location.search);
        const selected = params.get('selected')?.split(',') || [];
        const sync = params.get('sync') || 'broadcast';
        const requirement = params.get('text');

        const endpoint = '/api/run-tests'; // Using our restored shim for now
        const response = await fetch(endpoint, {
          method: 'POST',
          body: JSON.stringify({ runId, selected, sync, requirement })
        });

        if (!response.body) return;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (isOrchestrating) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const event = JSON.parse(line.replace('data: ', ''));
                handleRunEvent(event);
              } catch (e) { /* Buffer issue or heartbeats */ }
            }
          }
        }
      } catch (error) {
        console.error("[Controller] Stream connection failed:", error);
      }
    };

    orchestrateRun();
    return () => { isOrchestrating = false; };
  }, [runId, handleRunEvent]);

  // 4. Diagnostic Trigger
  useEffect(() => {
    if (state === 'completed' || state === 'critical') {
      fetchDiagnostics();
    }
  }, [state, fetchDiagnostics]);

  return {
    state,
    logs,
    run: { 
      id: runId, 
      name: "Active Journey", 
      source: "manual" as const, 
      state, 
      createdAt: new Date().toISOString(),
      steps: [] // Will be hydrated by stream if possible
    }, 
    failures: [], // Will be hydrated by HUD on selection
    patterns,
    recommendations,
    actions: {
      retry: () => window.location.reload(),
      selectFailure: (f: any) => selectContext(f),
      selectPattern: (p: any) => selectContext(p)
    }
  };
}
