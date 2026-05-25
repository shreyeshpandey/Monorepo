import { chromium, Browser, BrowserContext, Page } from "playwright";
import { BrainService } from "./brain-service";
import { AuditService } from "./audit-service";
import { SessionOrchestrator, RuntimeState } from "./runtime/SessionOrchestrator";
import { HydrationIntelligence } from "./runtime/HydrationIntelligence";
import { SemanticHasher } from "./runtime/SemanticHasher";
import { WorkflowStateMachine, WorkflowStage } from "./runtime/WorkflowStateMachine";
import { TacticalMemoryEngine, ActionMemory, FailureType } from "./runtime/TacticalMemoryEngine";
import { CandidateGenerator } from "./runtime/CandidateGenerator";
import { TacticalCompressionEngine } from "./runtime/TacticalCompressionEngine";
import { MissionPlanningOrchestrator, OrchestrationEvent, Signal } from "./runtime/MissionPlanningOrchestrator";
import { semanticMemoryStore, MemoryTelemetryEvent } from "./runtime/SemanticMemoryStore";
import { durableWorkflowOrchestrator, DurableWorkflowOrchestrator } from "./runtime/DurableWorkflowOrchestrator";
import { DurabilityTelemetryEvent, MissionSnapshot } from "./runtime/MissionSnapshot";
import { browserFleetManager } from "./runtime/BrowserFleetManager";

export interface ExecutionEvent {
  level: "info" | "neural" | "critical";
  message: string;
  detail?: string;
  timestamp: number;
  screenshot?: string;
  metadata?: any;
}

export class SovereignEngine {
  private brain: BrainService;
  private audit: AuditService;
  private missionId: string;
  private requirement: string;
  private url: string;

  public onEvent?: (event: ExecutionEvent) => void;

  constructor(requirement: string, url: string, missionId?: string) {
    this.brain = new BrainService();
    this.audit = new AuditService();
    this.missionId = missionId || `MISSION-${Date.now()}`;
    this.requirement = requirement;
    this.url = url;
  }

  private async log(level: "info" | "neural" | "critical", message: string, detail?: string, screenshot?: string, metadata?: any) {
    const event: ExecutionEvent = {
      level,
      message,
      detail,
      timestamp: Date.now(),
      screenshot,
      metadata
    };
    
    // 1. Real-time stream
    this.onEvent?.(event);
    
    // 2. Persistent Vault
    await this.audit.logEvent(this.missionId, event);
  }

  async execute() {
    await this.audit.startMission(this.missionId, this.requirement, this.url);
    this.log("info", "Sovereign Intelligence: Initializing Native Engine...", `Mission ID: ${this.missionId}`);
    
    const isDev = process.env.NODE_ENV === "development";
    const wsEndpoint = process.env.BROWSER_WS_ENDPOINT;

    // ── Browser Fleet Allocation (BFP-1.0) ─────────────────────────────
    const session = await browserFleetManager.allocateSession({
        mode: wsEndpoint ? 'remote_cdp' : 'local',
        wsEndpoint: wsEndpoint,
        headless: !isDev,
        viewport: { width: 1280, height: 720 }
    });

    const { context, page, sessionId } = session;

    const orchestrator = new SessionOrchestrator(session.browser, context, page);
    const hydration = new HydrationIntelligence(page);
    const memoryEngine = new TacticalMemoryEngine();

    try {
      this.log("info", `Navigating to: ${this.url}`, "Establishing neural link");
      await page.goto(this.url, { waitUntil: "networkidle" });

      // ── Strategic Reconnaissance (MPO-2.0 Evolution) ────────────────────
      this.log("neural", "Strategic Reconnaissance: Analyzing landing state...");
      const initialMap = await this.getSemanticMap(page);
      const dynamicPlan = await this.brain.generateStrategicPlan(this.requirement, initialMap);
      
      const mpo = new MissionPlanningOrchestrator(dynamicPlan);
      
      this.log("info", `Dynamic Strategy Synthesized: ${dynamicPlan.nodes.length} nodes created.`);
      
      await this.runMission(orchestrator, mpo, memoryEngine, hydration, sessionId);

      this.log("info", "MISSION COMPLETE: Objective Satisfied");
      await this.audit.endMission(this.missionId, "success");

    } catch (error: any) {
      this.log("critical", "MISSION ABORTED: Engine Failure", error.message);
      await this.audit.endMission(this.missionId, "failed");
      throw error;
    } finally {
      // ── Safety Cleanup (BFP-1.0) ───────────────────────────────────
      try {
        if (page && !page.isClosed()) {
            await page.waitForTimeout(3000); 
        }
      } catch (e) {
        // Silently ignore cleanup wait errors if browser is already gone
      }
      await browserFleetManager.releaseSession(sessionId);
    }
  }

  /**
   * DWP-1.0: Resumes a mission from a persisted snapshot.
   */
  public async resume(snapshotId: string): Promise<void> {
    const { snapshot, assessment } = await durableWorkflowOrchestrator.restore(snapshotId);
    
    this.log("info", `[DWP] Resuming Mission: ${snapshot.missionId}`, `Hydration Confidence: ${assessment.hydrationConfidence * 100}%`);
    
    this.requirement = snapshot.plan.requirement;
    this.missionId = snapshot.missionId;
    this.url = snapshot.browserState.url;

    const fleetSession = await browserFleetManager.allocateSession({
        mode: process.env.BROWSER_WS_ENDPOINT ? 'remote_cdp' : 'local',
        wsEndpoint: process.env.BROWSER_WS_ENDPOINT,
        headless: false,
        viewport: snapshot.browserState.viewport || { width: 1280, height: 720 }
    });

    const { context, page, sessionId } = fleetSession;
    await context.addCookies(snapshot.browserState.cookies);
    await page.goto(this.url, { waitUntil: 'networkidle' });

    const orchestrator = new SessionOrchestrator(fleetSession.browser, context, page);
    orchestrator.hydrate(snapshot.runtimeState);

    const memoryEngine = new TacticalMemoryEngine();
    memoryEngine.hydrate(snapshot.memory);

    const hydration = new HydrationIntelligence(page);

    const mpo = new MissionPlanningOrchestrator(snapshot.plan);
    mpo.hydrate(
        snapshot.plan, 
        snapshot.orchestrationState.currentNodeId, 
        snapshot.orchestrationState.completedNodeIds, 
        snapshot.orchestrationState.phaseRuntimeStates
    );

    this.log("critical", "DWP Resumption: Handshake complete.", "Resuming execution loop...");
    
    try {
        await this.runMission(orchestrator, mpo, memoryEngine, hydration, sessionId);
        this.log("info", "MISSION COMPLETE: Objective Satisfied (Post-Resumption)");
        await this.audit.endMission(this.missionId, "success");
    } catch (error: any) {
        this.log("critical", "RESUMPTION FAILED: Engine Failure", error.message);
        await this.audit.endMission(this.missionId, "failed");
        throw error;
    } finally {
        try {
            if (page && !page.isClosed()) {
                await page.waitForTimeout(3000);
            }
        } catch (e) {}
        await browserFleetManager.releaseSession(sessionId);
    }
  }

  /**
   * Shared Re-entrant Execution Runtime
   */
  private async runMission(
    orchestrator: SessionOrchestrator, 
    mpo: MissionPlanningOrchestrator, 
    memoryEngine: TacticalMemoryEngine,
    hydration: HydrationIntelligence,
    sessionId: string
  ) {
    const page = orchestrator.getPage();
    const context = page.context();

    mpo.onOrchestrationEvent = (evt: OrchestrationEvent) => {
        this.log(
          "neural",
          `[MPO] ${(evt.eventType || 'unknown').toUpperCase().replace(/_/g, ' ')}`,
          `[${evt.nodeId}] ${evt.nodeLabel} — Budget: ${evt.stepsConsumed}/${evt.stepBudget} | Confidence: ${(evt.phaseConfidence * 100).toFixed(0)}%`,
          undefined,
          evt.detail
        );
      };

      // ── Durable Workflow Layer (DWP-1.0) ───────────────────────────────
      durableWorkflowOrchestrator.onTelemetryEvent = (evt: DurabilityTelemetryEvent) => {
        this.log(
          "info",
          `[DWP] ${(evt.eventType || 'unknown').toUpperCase().replace(/_/g, ' ')}`,
          evt.detail,
          undefined,
          evt.snapshotId ? `Snapshot ID: ${evt.snapshotId}` : undefined
        );
      };

    let isDone = false;
    let lastAction: any = null;
    let checkpointIndex = 0;

    while (!isDone) {
        const currentPhase = mpo.getCurrentPhase();
        const stage = currentPhase.targetStage;

        this.log("info", `[NODE] Entering: ${currentPhase.label}`, `Requirement: ${currentPhase.requirement}`);

        let phaseStepCount = 0;
        let phaseDone = false;

        while (!phaseDone) {
          phaseStepCount++;
          
          if (mpo.isPhaseComplete()) {
            this.log("neural", `[NODE] Budget Exhausted: ${currentPhase.label}`, "Traversing to next node...");
            const next = mpo.traverse("SUCCESS");
            if (!next) { isDone = true; break; }
            phaseDone = true;
            continue;
          }

          this.log("neural",
            `[${currentPhase.label}] Stabilizing... (Step ${phaseStepCount}/${currentPhase.stepBudget})`,
            `Epoch: ${orchestrator.state.domEpoch}`
          );
          await hydration.waitForStability(10000, true);

          // 1. SENSE: Capture high-fidelity state
          const screenshot = await page.screenshot({ type: "jpeg", quality: 60 });
          const map = await this.getSemanticMap(page);
          
          const stateHash = SemanticHasher.generate({
            url: page.url(),
            workflowStage: stage,
            primaryElements: map.elements.slice(0, 5).map((e: any) => e.text)
          });
          (map as any).stateHash = stateHash;

          // Tactical Memory Check (Oscillation Detection)
          if (memoryEngine.isOscillating(stateHash)) {
             this.log("critical", "Tactical Oscillation Detected", "Engine is bouncing between identical semantic states. Signaling MPO failure.");
             orchestrator.decreaseConfidence();
             
             // Adaptive Recovery Trigger
             const next = mpo.traverse("FAILURE");
             if (next) {
                phaseDone = true;
                continue;
             }
          }

          // 2. THINK: Neural Reasoning with Protocol Repair Layer
          const candidates = CandidateGenerator.generate(
            map.elements, 
            stage, 
            orchestrator.state.domEpoch, 
            memoryEngine, 
            currentPhase.extraBoostKeywords
          );
          const compressedView = TacticalCompressionEngine.compress(candidates);
          (map as any).compressedView = compressedView;

          this.log(
            "neural", 
            "Observation updated.", 
            `Stage: ${stage.toUpperCase()} | Hash: ${stateHash} | Candidates: ${candidates.length}`, 
            `data:image/jpeg;base64,${screenshot.toString("base64")}`
          );

          let decision: any;
          let isValid = false;
          let firewallError = "";
          let failureType: FailureType = 'protocol_violation';

          for (let attempt = 0; attempt < 3; attempt++) {
            try {
               decision = (attempt === 0) 
                  ? await this.brain.think(currentPhase.requirement, map, lastAction)
                  : await this.brain.repair(currentPhase.requirement, {
                      failureType,
                      firewallError,
                      lastInvalidResponse: decision,
                      instruction: failureType === 'protocol_violation' 
                        ? "The JSON response was malformed. Correct the format ONLY."
                        : "The tactical choice was rejected. Select a valid TID from the candidates."
                    });

               if (decision.target) {
                  const chosen = candidates.find(c => c.id === decision.target);
                  if (!chosen) {
                     failureType = 'semantic_contradiction';
                     throw new Error(`Cognitive Firewall Block: TID ${decision.target} is NOT in the allowed candidate list.`);
                  }
                  if (chosen.domEpoch !== orchestrator.state.domEpoch) {
                     failureType = 'state_oscillation';
                     throw new Error(`Stale Execution Block: Candidate ${decision.target} is from a previous DOM epoch.`);
                  }
               }
               
               if (decision.action === 'error') throw new Error(`Brain Fault: ${decision.reasoning}`);

               isValid = true;
               break;
            } catch (error: any) {
               firewallError = error.message;
               this.log(
                 "neural", 
                 `Protocol Fault (Attempt ${attempt + 1})`, 
                 firewallError,
                 undefined,
                 { failureType, usage: decision?.usage }
               );
               if (attempt === 2) this.log("critical", "Strategic Failure", "Maximum protocol repair attempts exhausted.");
            }
          }

          if (!isValid) {
            mpo.recordStep(false);
            continue;
          }
          
          // 3. ACT: Tactical Execution & Durable Memory
          try {
            const actionId = `ACT-${Date.now()}`;
            memoryEngine.recordAction({
                actionId,
                timestamp: Date.now(),
                missionStage: stage,
                actionType: decision.action,
                targetTid: decision.target || '',
                targetText: decision.targetText || '',
                outcome: 'pending',
                resultingStateHash: null
            });

            this.log(
                "info", 
                `Decision: ${decision.action.toUpperCase()}`, 
                decision.target || "", 
                undefined, 
                { ...decision, usage: decision.usage }
            );

            if (decision.action === 'COMPLETED' || decision.action === 'completed') {
                this.log("info", "Mission Signal: COMPLETE", decision.reasoning);
                const next = mpo.traverse("SUCCESS");
                if (!next) { isDone = true; break; }
                phaseDone = true;
                continue;
            }

            await orchestrator.interact(decision);
            lastAction = decision;
            
            memoryEngine.updateOutcome(actionId, 'success', stateHash);
            mpo.recordStep(true);

            if (phaseStepCount % 3 === 0) {
              await durableWorkflowOrchestrator.checkpoint({
                missionId: this.missionId,
                checkpointIndex: ++checkpointIndex,
                plan: mpo.getPlan(),
                memory: memoryEngine.getMemories(),
                runtimeState: orchestrator.state,
                orchestrationState: {
                    currentNodeId: currentPhase.phaseId,
                    completedNodeIds: Array.from(mpo['completedNodeIds'] as any),
                    phaseRuntimeStates: Object.fromEntries(mpo['phaseStates'] as any),
                },
                browserState: {
                    url: page.url(),
                    cookies: await context.cookies(),
                    localStorage: await page.evaluate(() => JSON.stringify(localStorage)),
                },
                semanticHints: {
                    workflowStage: stage,
                    lastSuccessfulTarget: decision.targetText
                }
              });
            }
          } catch (error: any) {
            this.log("neural", "Action Failure", error.message);
            mpo.recordStep(false);
            
            const next = mpo.traverse("FAILURE");
            if (next) {
                phaseDone = true;
                continue;
            }
          }
        }
    }
  }

  private async getSemanticMap(page: Page) {
    const elements = await page.evaluate(() => {
      const walk = (node: Element, depth: number): any[] => {
        const results: any[] = [];
        const isVisible = (el: Element) => {
          const style = window.getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
        };

        if (isVisible(node)) {
          const rect = node.getBoundingClientRect();
          const interactive = ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'].includes(node.tagName) || 
                              node.hasAttribute('onclick') || 
                              node.getAttribute('role') === 'button';

          if (interactive || (depth < 3 && node.children.length > 0)) {
            // Native Tagging: Inject TID into DOM for deterministic targeting
            const tid = `tid-${Math.random().toString(36).slice(2, 9)}`;
            node.setAttribute('data-tid', tid);

            results.push({
              tid: tid,
              tag: node.tagName,
              text: node.textContent?.trim().slice(0, 100),
              x: rect.x,
              y: rect.y,
              width: rect.width,
              height: rect.height,
              id: node.id,
              role: node.getAttribute('role') || 'element',
              interactive
            });
          }
        }

        for (const child of Array.from(node.children)) {
          results.push(...walk(child, depth + 1));
        }
        return results;
      };

      return walk(document.body, 0);
    });

    return {
      url: page.url(),
      timestamp: Date.now(),
      elements: elements
    };
  }
}
