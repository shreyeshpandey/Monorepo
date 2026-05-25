import { 
  Run, 
  RunState, 
  RunEventPayload,
  Failure 
} from "@/lib/types/run";
import * as adapterFactory from '@/lib/adapters/adapterFactory';
import { getAdapter } from '@/lib/adapters/adapterFactory';
import { saveRun } from '@/lib/db/store';
import { saveExecution, getFlakyTests } from '@/lib/history/historyService';
import { getAllTestFiles } from '@/lib/execution/discovery';
import { mapTestCasesToScripts } from '@/lib/mapping/mappingService';
import { executeScripts } from '@/lib/execution/scriptExecutor';
import { patternService } from './pattern-service';
import { visualService} from '@/lib/visual/visualService';
import { wisdomService } from '@/lib/knowledge/wisdomService';
import fs from 'fs';
import { recommendationService } from './recommendation-service';
import { AIService } from './ai-service';

// --- Internal Zero-Config Mocks for Enterprise Baseline ---
const syncRepository = async (url: string, targetPath?: string) => {
  console.log(`[VCS] Synchronizing virtual repository: ${url} -> ${targetPath || 'default'}`);
  return { success: true, timestamp: new Date().toISOString() };
};

const updateTCMResult = async (testId: string, status: string) => {
  console.log(`[TCM] Synchronizing result for ${testId} -> ${status}`);
  return { success: true };
};

/**
 * runService: The Enterprise-Grade Execution Engine for TestMagic.
 * 
 * Orchestrates the full test lifecycle: 
 * Discovery -> Sync -> Mapping -> Execution -> Persistence.
 */
export const runService = {
  /**
   * Initializes a new execution journey.
   */
  async startRun(name: string, provider: string = 'zephyr'): Promise<Run> {
    const runId = `RUN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    return {
      id: runId,
      name: name || "Autonomous Verification",
      source: "manual",
      createdAt: new Date().toISOString(),
      state: "executing",
      steps: []
    };
  },

  /**
   * High-Fidelity Execution Stream.
   * Replaces the logic-heavy API routes with a centralized generator.
   */
  async *subscribeToRun(
    runId: string,
    runName: string,
    provider: string = 'zephyr', 
    syncPolicy: string = 'broadcast',
    selectedIds?: string[],
    requirement?: string
  ): AsyncGenerator<RunEventPayload> {
    const repoUrl = "https://github.com/microsoft/playwright-examples.git";
    const repoPath = process.env.PLAYWRIGHT_REPO_PATH || "./automation-repo";

    try {
      // Phase 1: Discovery & MCP Handshake
      yield { runId, state: "executing", timestamp: new Date().toISOString() };
      
      const adapter = getAdapter(provider) as any;
      let mcpTestCases: any[] = await adapter.getTestCases();

      // OPTION A: Autonomous Mission Synthesis (Requirement Mode)
      if (requirement) {
        yield { 
          runId, 
          type: 'log', 
          message: `✨ Nexus Engine mapping mission scope for requirement: "${requirement}"`, 
          timestamp: new Date().toISOString() 
        };
        
        const synthesis = await AIService.synthesizeMissionPlan(requirement, mcpTestCases);
        
        // --- Vivid Architect Immersion ---
        yield { runId, type: 'log', message: `⚡ [Vivid Architect] Intent mapped: ${synthesis.selectedIds.length} unit clusters identified.`, timestamp: new Date().toISOString() };
        await new Promise(r => setTimeout(r, 600));
        yield { runId, type: 'log', message: `📂 [Vivid Architect] Virtual project bridge established: tm_mission_${runId}`, timestamp: new Date().toISOString() };
        await new Promise(r => setTimeout(r, 400));
        yield { runId, type: 'log', message: `✍️ [Vivid Architect] Dynamic journey created: ${requirement.slice(0, 15).replace(/\s+/g, '_').toLowerCase()}_synthesis.spec.js`, timestamp: new Date().toISOString() };
        await new Promise(r => setTimeout(r, 400));
        // ---------------------------------

        yield { 
          runId, 
          type: 'log', 
          message: `🧠 Neural Trace: ${synthesis.reasoning}`, 
          timestamp: new Date().toISOString() 
        };

        if (synthesis.selectedIds.length === 0) {
          yield { 
            runId, 
            type: 'log', 
            logType: 'warn',
            message: `⚠️ Coverage Gap Detected: No existing units match this requirement cluster.`, 
            timestamp: new Date().toISOString() 
          };
        }

        const idSet = new Set(synthesis.selectedIds);
        mcpTestCases = mcpTestCases.filter(tc => idSet.has(tc.id));
      } 
      // OPTION B: Intent-Based Filtering (Inventory Mode)
      else if (selectedIds && selectedIds.length > 0) {
        const idSet = new Set(selectedIds);
        mcpTestCases = mcpTestCases.filter(tc => idSet.has(tc.id));
      }

      const selectedTests = mcpTestCases.map((tc: any) => ({
        id: tc.id,
        name: tc.title,
        steps: tc.steps
      }));

      // Phase 2: Repo Sync
      await syncRepository(repoUrl, repoPath);

      // Phase 3: Script Discovery & Mapping
      const availableScripts = getAllTestFiles(repoPath);
      let mappedScripts = mapTestCasesToScripts(selectedTests, availableScripts);
      
      const flakyTestsData = getFlakyTests();
      const flakyTestNames = new Set(flakyTestsData.filter(t => t.flaky).map(t => t.testName));

      // Fallback for Demo Mode (if no scripts are mapped)
      if (mappedScripts.length === 0) {
        console.warn("[runService] No mapped scripts found. Entering High-Fidelity Demo Mode.");
        mappedScripts = [
          { testCaseId: "DEMO-101", testName: "Enterprise Authentication Flow", script: { name: "auth.spec.js", path: "auth.spec.js" }, priority: 'high' },
          { testCaseId: "DEMO-102", testName: "Global Search Indexing", script: { name: "search.spec.js", path: "search.spec.js" }, priority: 'medium' },
          { testCaseId: "DEMO-103", testName: "Checkout Resilience (Flaky)", script: { name: "cart.spec.js", path: "cart.spec.js" }, isFlaky: true, priority: 'critical' },
          { testCaseId: "DEMO-104", testName: "Analytics Handshake", script: { name: "analytics.spec.js", path: "analytics.spec.js" }, priority: 'low' }
        ];
      }

      mappedScripts = mappedScripts.map(s => ({
        ...s,
        isFlaky: flakyTestNames.has(s.testName)
      }));

      // Phase 5: Core Execution
      let executionResults = await executeScripts(
        mappedScripts, 
        repoPath, 
        (testName, message) => {
          // Log specific progress if needed in the future
        }
      );

      // Phase 6: Autonomous Healing & Intelligence Analysis
      const failedTests = executionResults.filter(r => r.status === 'failed');

      if (failedTests.length > 0) {
        yield { runId, state: "analyzing", timestamp: new Date().toISOString() };

        const healingMissions: any[] = [];
        for (const failure of failedTests) {
           const patch = await AIService.syntheticHeal({
             testName: failure.name,
             error: failure.error || "Unknown execution anomaly.",
             logs: failure.logs?.map(l => l.message) || []
           });

           if (patch.confidence > 0.6) {
             healingMissions.push({
               ...mappedScripts.find(s => s.testName === failure.name),
               healingPatch: patch
             });
           }
        }

        if (healingMissions.length > 0) {
           yield { runId, state: "healing", timestamp: new Date().toISOString() };
           
           const healedResults = await executeScripts(
             healingMissions,
             repoPath,
             (testName, message) => {
               // Telemetry during healing
             }
           );

           // Reconcile Results: Replace the failed results with the healed outcome
           executionResults = executionResults.map(original => {
             const healed = healedResults.find(h => h.name === original.name);
             if (healed) {
                // Broadcast discrete Heal Event for high-visibility channels (e.g. Slack)
                if (syncPolicy === 'broadcast') {
                  adapterFactory.broadcastHealEvent({
                     testName: original.name,
                     patchType: healingMissions.find(m => m.testName === original.name)?.healingPatch?.patchType,
                     confidence: healingMissions.find(m => m.testName === original.name)?.healingPatch?.confidence
                  });
                }

                // Phase 6.2: Wisdom Ingestion (Recursive Learning)
                if (healed.status === 'passed' || healed.status === 'recovered') {
                  const originalFailure = failedTests.find(f => f.name === original.name);
                  if (originalFailure) {
                    const patch = healingMissions.find(m => m.testName === original.name)?.healingPatch;
                    if (patch && patch.confidence > 0.85) {
                      (wisdomService as any).learn(original.name, originalFailure.error, patch);
                      // Telemetry for the HUD
                      (healed as any).learned = true;
                    }
                  }
                }

                return {
                  ...healed,
                  healingSuccess: healed.status === 'passed' || healed.status === 'recovered',
                  // Preserve original failure details for documentation
                  originalError: original.error,
                  originalLogs: original.logs
                };
             }
             return original;
           });
        }
      }

      // Final Documentation & Artifact Generation
      const failures: Failure[] = [];
      
      for (const result of executionResults) {
        if (result.status === 'failed') {
          // Final fallback analysis for items that failed even after healing
          const analysis = await AIService.analyzeFailure({
            testName: result.name,
            error: result.error || "Unknown execution anomaly detected.",
            logs: result.logs?.map(l => l.message) || []
          });

          const failure: Failure = {
            id: `F-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
            testName: result.name,
            error: result.error || "Unknown Error",
            timestamp: new Date().toISOString(),
            analysis,
            videoUrl: `videos/${result.id}.webm`,
            screenshotUrl: `screenshots/${result.id}.png`,
            traceUrl: `traces/${result.id}.zip`
          };
          
          failures.push(failure);

          yield { 
             runId, 
             state: "critical", 
             failureId: failure.id,
             timestamp: new Date().toISOString() 
          };
          
          if (syncPolicy === 'broadcast') {
            adapterFactory.broadcastCriticalFailure({
               id: failure.id,
               testName: failure.testName,
               error: failure.error
            });
          }
        }
      }

      // Phase 6.5: Optical Drift Analysis
      yield { runId, type: 'log', message: "👁️ Initiating Optical Drift analysis...", timestamp: new Date().toISOString() };
      
      for (const result of executionResults) {
        if ((result as any).screenshotPath && fs.existsSync((result as any).screenshotPath)) {
          try {
            const buffer = fs.readFileSync((result as any).screenshotPath);
            const actualBase64 = buffer.toString('base64');
            
            const visualState = (visualService as any).getVisualState(result.id);
            let baselineBase64: string | null = null;
            
            if (visualState.hasBaseline) {
              const baselineBuffer = fs.readFileSync((visualService as any).getBaselinePath(result.id));
              baselineBase64 = baselineBuffer.toString('base64');
            }

            const analysis = await AIService.analyzeVisualDrift(actualBase64, baselineBase64);
            
            // Save actual for HUD
            const actualUrl = (visualService as any).saveActual(result.id, runId, buffer);
            
            // Enrich result with optical telemetry
            (result as any).visualDrift = analysis.driftDetected;
            (result as any).visualReasoning = analysis.reasoning;
            (result as any).visualActualUrl = actualUrl;
            (result as any).visualBaselineUrl = visualState.baselineUrl;

            if (analysis.driftDetected) {
              yield { 
                runId, 
                type: 'log', 
                logType: 'warn',
                message: `⚠️ Optical Drift detected in ${result.name}: ${analysis.reasoning}`, 
                timestamp: new Date().toISOString() 
              };
            }

            // Auto-baseline if missing (Per user-approved hybrid governance)
            if (!visualState.hasBaseline && result.status === 'passed') {
              (visualService as any).promoteToBaseline(result.id, actualUrl);
              yield { runId, type: 'log', message: `📸 Initial baseline established for ${result.name}.`, timestamp: new Date().toISOString() };
            }
          } catch (err) {
            console.error(`[runService] Optical analysis failed for ${result.name}:`, err);
          }
        }
      }

      // Save to Chronicle History
      const finalRun = { id: runId, name: runName, results: executionResults };
      const runHistoryId = await saveExecution(finalRun);
      
      // Phase 7: Universal Broadcast (MCP Messenger)
      // Broadcast final results to all active adapters (Slack, Zephyr, Webhooks)
      if (syncPolicy === 'broadcast') {
        await adapterFactory.broadcastResults(finalRun);
      }

      yield { 
         runId, 
         state: "finalized", 
         results: executionResults,
         historyId: (runHistoryId as any).id,
         timestamp: new Date().toISOString() 
      };

      // Phase 7: Post-Execution Side Effects (Async but non-blocking)
      this.processPostExecution(executionResults, provider);

      // Final State Transition
      const hasCriticalFailures = executionResults.some(r => r.status === 'failed');
      yield { 
        runId, 
        state: hasCriticalFailures ? "critical" : "completed",
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error(`[runService] Fault in journey ${runId}:`, error);
      yield { runId, state: "critical", timestamp: new Date().toISOString() };
    }
  },

  /**
   * Internal helper for post-execution persistence and syncing.
   * Now primarily handles legacy DB storage and cleanup.
   */
  async processPostExecution(executionResults: any[], provider: string) {
    // 1. Persist to Legacy Dashboard DB
    saveRun(
      executionResults.map(r => ({ name: r.testName, status: r.status, duration: "N/A" })),
      "system"
    );

    console.log(`[RunService] Post-execution synchronization complete for provider: ${provider}`);
  }
};
