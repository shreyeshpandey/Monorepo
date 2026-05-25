import { CohereClient } from "cohere-ai";

export interface StructuredTacticalCognitionProtocol {
  protocolVersion: "STCP-1.0";
  cognition: {
    tacticalReasoning: string;
    stateReasoning: string;
  };
  execution: {
    decisionType: "navigation" | "interaction" | "recovery" | "validation" | "completion";
    action: "CLICK" | "TYPE" | "WAIT" | "GO_BACK" | "SCROLL" | "COMPLETED" | "error";
    target?: string;
    targetText?: string;
    value?: string;
    candidateMetadata?: {
      candidateRank?: number;
      workflowStage?: string;
      semanticZone?: string;
    };
  };
  runtime: {
    expectedTransition: {
      transitionType: "url_change" | "modal_open" | "state_update" | "navigation" | "content_change" | "none";
      targetStateHint?: string;
    };
    stateAssessment: {
      currentStage: string;
      lastActionResult: string;
      transitionDetected: boolean;
      riskLevel: string;
    };
    traceContext?: {
      missionId?: string;
      cycleId?: string;
      stateHash?: string;
      domEpoch?: number;
    };
    allowedActions: string[];
    confidence: number;
  };
}

export interface BrainAction {
  action: "CLICK" | "TYPE" | "WAIT" | "GO_BACK" | "SCROLL" | "COMPLETED" | "error" | "click" | "type" | "wait" | "go_back" | "scroll" | "completed";
  target?: string;
  targetText?: string;
  value?: string;
  reasoning: string;
  expectedOutcome?: string;
  stateAssessment?: {
    currentStage: string;
    lastActionResult: string;
    transitionDetected: boolean;
    riskLevel: string;
  };
  confidence?: number;
  stcpPayload?: StructuredTacticalCognitionProtocol;
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
}

export interface RepairContext {
  failureType: string;
  firewallError: string;
  lastInvalidResponse: any;
  instruction: string;
}

export class STCPValidationError extends Error {
  constructor(public message: string, public invalidPayload?: any) {
    super(`STCP Validation Fault: ${message}`);
    this.name = "STCPValidationError";
  }
}

export class STCPRuntimeValidator {
  static validate(payload: any): StructuredTacticalCognitionProtocol {
    if (!payload || typeof payload !== "object") {
      throw new STCPValidationError("Root payload must be a non-null object.");
    }
    if (payload.protocolVersion !== "STCP-1.0") {
      throw new STCPValidationError(`Protocol version desync. Expected STCP-1.0, received ${payload?.protocolVersion}`);
    }
    
    // Cognition verification
    if (!payload.cognition || typeof payload.cognition !== "object") {
      throw new STCPValidationError("Missing required namespace: cognition");
    }
    if (!payload.cognition.tacticalReasoning || typeof payload.cognition.tacticalReasoning !== "string") {
      throw new STCPValidationError("cognition.tacticalReasoning must be a valid string.");
    }
    if (!payload.cognition.stateReasoning || typeof payload.cognition.stateReasoning !== "string") {
      throw new STCPValidationError("cognition.stateReasoning must be a valid string.");
    }

    // Execution verification
    if (!payload.execution || typeof payload.execution !== "object") {
      throw new STCPValidationError("Missing required namespace: execution");
    }
    const validDecisionTypes = ["navigation", "interaction", "recovery", "validation", "completion", "authentication", "dashboard", "landing"];
    if (!validDecisionTypes.includes(payload.execution.decisionType)) {
      throw new STCPValidationError(`execution.decisionType invalid enum value: ${payload.execution.decisionType}`);
    }
    const validActions = ["CLICK", "TYPE", "WAIT", "GO_BACK", "SCROLL", "COMPLETED", "error", "click", "type", "wait", "go_back", "scroll", "completed"];
    if (!payload.execution.action || !validActions.includes(payload.execution.action)) {
      throw new STCPValidationError(`execution.action invalid enum value: ${payload.execution.action}`);
    }

    // Runtime verification
    if (!payload.runtime || typeof payload.runtime !== "object") {
      throw new STCPValidationError("Missing required namespace: runtime");
    }
    if (!payload.runtime.expectedTransition || typeof payload.runtime.expectedTransition !== "object") {
      throw new STCPValidationError("Missing required sub-object: runtime.expectedTransition");
    }
    const validTransitions = ["url_change", "modal_open", "state_update", "navigation", "content_change", "none"];
    if (!validTransitions.includes(payload.runtime.expectedTransition.transitionType)) {
      throw new STCPValidationError(`runtime.expectedTransition.transitionType invalid enum value: ${payload.runtime.expectedTransition.transitionType}`);
    }
    if (!payload.runtime.stateAssessment || typeof payload.runtime.stateAssessment !== "object") {
      throw new STCPValidationError("Missing required sub-object: runtime.stateAssessment");
    }
    if (!Array.isArray(payload.runtime.allowedActions)) {
      throw new STCPValidationError("runtime.allowedActions must be an array of string permissions.");
    }
    if (typeof payload.runtime.confidence !== "number" || payload.runtime.confidence < 0 || payload.runtime.confidence > 1) {
      throw new STCPValidationError("runtime.confidence must be a normalized numeric score between 0.0 and 1.0.");
    }

    // Normalize casing for action string
    payload.execution.action = payload.execution.action.toUpperCase();

    return payload as StructuredTacticalCognitionProtocol;
  }
}

const stcpSchema = {
  type: "object",
  properties: {
    protocolVersion: { type: "string", enum: ["STCP-1.0"] },
    cognition: {
      type: "object",
      properties: {
        tacticalReasoning: { type: "string", description: "Justification for the explicit tactical execution choice" },
        stateReasoning: { type: "string", description: "Assessment of document layout stability and previous frame transitions" }
      },
      required: ["tacticalReasoning", "stateReasoning"]
    },
    execution: {
      type: "object",
      properties: {
        decisionType: { type: "string", enum: ["navigation", "interaction", "recovery", "validation", "completion", "authentication", "dashboard", "landing"] },
        action: { type: "string", enum: ["CLICK", "TYPE", "WAIT", "GO_BACK", "SCROLL", "COMPLETED", "error"] },
        target: { type: "string", description: "Exact Tactical ID (TID) referenced from the compressed map" },
        targetText: { type: "string", description: "Exact string text or aria-role corresponding to the targeted TID" },
        value: { type: "string", description: "Input parameter string if action requires TYPE execution" },
        candidateMetadata: {
          type: "object",
          properties: {
            candidateRank: { type: "number" },
            workflowStage: { type: "string" },
            semanticZone: { type: "string" }
          }
        }
      },
      required: ["decisionType", "action"]
    },
    runtime: {
      type: "object",
      properties: {
        expectedTransition: {
          type: "object",
          properties: {
            transitionType: { type: "string", enum: ["url_change", "modal_open", "state_update", "navigation", "content_change", "none"] },
            targetStateHint: { type: "string", description: "Predictive subtext describing the expected client DOM adjustment" }
          },
          required: ["transitionType"]
        },
        stateAssessment: {
          type: "object",
          properties: {
            currentStage: { type: "string" },
            lastActionResult: { type: "string" },
            transitionDetected: { type: "boolean" },
            riskLevel: { type: "string" }
          },
          required: ["currentStage", "lastActionResult", "transitionDetected", "riskLevel"]
        },
        traceContext: {
          type: "object",
          properties: {
            missionId: { type: "string" },
            cycleId: { type: "string" },
            stateHash: { type: "string" },
            domEpoch: { type: "number" }
          }
        },
        allowedActions: {
          type: "array",
          items: { type: "string" }
        },
        confidence: { type: "number", minimum: 0, maximum: 1 }
      },
      required: ["expectedTransition", "stateAssessment", "allowedActions", "confidence"]
    }
  },
  required: ["protocolVersion", "cognition", "execution", "runtime"]
};

/**
 * BrainService: The Sovereign Decision Engine.
 * Evolved to implement the Structured Tactical Cognition Protocol (STCP-1.0).
 */
export class BrainService {
  private client: CohereClient;

  constructor() {
    this.client = new CohereClient({
      token: process.env.COHERE_API_KEY || "",
    });
  }

  async think(requirement: string, map: any, lastAction?: any): Promise<BrainAction> {
    const tacticalView = map.compressedView || JSON.stringify(this.simplifyMap(map).elements, null, 2);
    
    const traceContext = map.traceContext || {
      missionId: map.missionId || "MISSION_DEFAULT",
      cycleId: `CYC-${Date.now()}`,
      stateHash: map.stateHash || "HASH_INIT",
      domEpoch: map.domEpoch || 0
    };

    const allowedActions = ["CLICK", "TYPE", "SCROLL", "WAIT", "GO_BACK", "COMPLETED"];

    const prompt = `# Structured Tactical Cognition Protocol (STCP-1.0) — Directives

## Sovereign Operating Doctrine
You operate as a constrained tactical decision worker under strict protocol-governed boundaries. 
You are explicitly forbidden from freeform exploration or procedural test script authoring. 
You must select deterministic execution targets exclusively from pre-qualified candidate zones.

## PRIMARY MISSION OBJECTIVE
"${requirement}"

## REAL-TIME TRACE CONTEXT
* Mission ID: ${traceContext.missionId}
* Cycle ID: ${traceContext.cycleId}
* SHA State Hash: ${traceContext.stateHash}
* DOM Epoch Index: ${traceContext.domEpoch}
* Permitted Action Scopes: ${JSON.stringify(allowedActions)}

## BROWSER ENVIRONMENT STATE
* Client Location: ${map.url}
* Presentation Title: ${map.title}

## PREVIOUS ACTION TRACE
${lastAction ? JSON.stringify(lastAction, null, 2) : "None (Epoch Initialization Frame)"}

## MISSION-SCOPED TACTICAL VIEW (Bento-Box Candidate Zones)
${tacticalView}

## COGNITION SEPARATION PROTOCOLS
1. You MUST separate your internal evaluations: justify your tactical choice in \`cognition.tacticalReasoning\`, and analyze layout/hydration shifts in \`cognition.stateReasoning\`.
2. Target Grounding: Choose the exact \`execution.target\` string TID from the mission-scoped bento-box view. Provide the corresponding UI text exactly inside \`execution.targetText\`.
3. Predictive Transition: Clearly establish the expected physical transition bounds inside \`runtime.expectedTransition\`.
4. Authentication Priorities: If the mission scope implies AUTHENTICATION, aggressively target elements containing 'login', 'sign in', 'email', or 'password'. Completely ignore off-zone navigation rows.

## STRICT RESPONSE CONTRACT
Respond EXCLUSIVELY with a valid JSON object strictly matching the provider-enforced JSON Schema parameter. Do not output any markdown formatting code wrappers or preambles.`;

    const MAX_RETRIES = 3;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.client.chat({
          model: "command-r7b-12-2024",
          message: prompt,
          responseFormat: { 
            type: "json_object",
            schema: stcpSchema 
          },
        });

        const text = response.text || "{}";
        const rawPayload = JSON.parse(text);
        
        // Execute Final Local Runtime Authority Gate
        const stcp = STCPRuntimeValidator.validate(rawPayload);

        return {
          action: stcp.execution.action as any,
          target: stcp.execution.target,
          targetText: stcp.execution.targetText,
          value: stcp.execution.value,
          reasoning: stcp.cognition.tacticalReasoning,
          expectedOutcome: `${stcp.runtime.expectedTransition.transitionType}: ${stcp.runtime.expectedTransition.targetStateHint || ""}`,
          stateAssessment: stcp.runtime.stateAssessment,
          confidence: stcp.runtime.confidence,
          stcpPayload: stcp,
          usage: {
            inputTokens: response.meta?.tokens?.inputTokens || 0,
            outputTokens: response.meta?.tokens?.outputTokens || 0,
            totalTokens: (response.meta?.tokens?.inputTokens || 0) + (response.meta?.tokens?.outputTokens || 0)
          }
        };
      } catch (error: any) {
        const isRateLimit = error?.statusCode === 429 || error?.message?.includes("429");
        if (isRateLimit && attempt < MAX_RETRIES) {
          const waitMs = 10000 * attempt;
          console.warn(`[Brain/STCP] Provider concurrency backoff. Pausing ${waitMs / 1000}s before frame retry ${attempt + 1}/${MAX_RETRIES}...`);
          await new Promise(res => setTimeout(res, waitMs));
          continue;
        }
        console.error("[Brain/STCP] Protocol Generation Fault:", error?.message);
        // If local validation fails or parsing drops, fall back gracefully
        if (attempt === MAX_RETRIES) {
          return {
            action: "error",
            reasoning: `STCP Final Desync: ${error?.message || "Unknown schema fault"}`,
          };
        }
      }
    }

    return { action: "error", reasoning: "Maximum concurrency retries exceeded." };
  }

  async repair(requirement: string, repairContext: RepairContext): Promise<BrainAction> {
    const prompt = `# Structured Tactical Cognition Protocol (STCP-1.0) — Minimal Delta Repair

Your previous tactical generation was INTERCEPTED and REJECTED by the local Cognitive Firewall.

## PRIMARY MISSION OBJECTIVE
"${requirement}"

## FIREWALL FAULT CLASSIFICATION
* Violation Domain: ${repairContext.failureType}
* Evaluation Log: ${repairContext.firewallError}

## INTERCEPTED MALFORMED PAYLOAD
${JSON.stringify(repairContext.lastInvalidResponse, null, 2)}

## MANDATORY REPAIR INSTRUCTION
${repairContext.instruction}

Respond EXCLUSIVELY with a fully compliant STCP-1.0 namespaced JSON object adhering perfectly to the required provider schema format. Preserve your previous target TID choice unless explicitly forbidden by the firewall log.`;

    const MAX_RETRIES = 2;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.client.chat({
          model: "command-r7b-12-2024",
          message: prompt,
          responseFormat: { 
            type: "json_object",
            schema: stcpSchema 
          },
        });

        const text = response.text || "{}";
        const rawPayload = JSON.parse(text);
        
        const stcp = STCPRuntimeValidator.validate(rawPayload);

        return {
          action: stcp.execution.action as any,
          target: stcp.execution.target,
          targetText: stcp.execution.targetText,
          value: stcp.execution.value,
          reasoning: stcp.cognition.tacticalReasoning,
          expectedOutcome: `${stcp.runtime.expectedTransition.transitionType}: ${stcp.runtime.expectedTransition.targetStateHint || ""}`,
          stateAssessment: stcp.runtime.stateAssessment,
          confidence: stcp.runtime.confidence,
          stcpPayload: stcp,
          usage: {
            inputTokens: response.meta?.tokens?.inputTokens || 0,
            outputTokens: response.meta?.tokens?.outputTokens || 0,
            totalTokens: (response.meta?.tokens?.inputTokens || 0) + (response.meta?.tokens?.outputTokens || 0)
          }
        };
      } catch (error: any) {
        const isRateLimit = error?.statusCode === 429 || error?.message?.includes("429");
        if (isRateLimit && attempt < MAX_RETRIES) {
          const waitMs = 10000 * attempt;
          console.warn(`[Brain/STCP] Repair backoff. Pausing ${waitMs / 1000}s...`);
          await new Promise(res => setTimeout(res, waitMs));
          continue;
        }
        console.error("[Brain/STCP] Protocol Repair Layer Fault:", error?.message);
        if (attempt === MAX_RETRIES) {
          return {
            action: "error",
            reasoning: `STCP Repair Fault: ${error?.message || "Unknown schema fault"}`,
          };
        }
      }
    }
    return { action: "error", reasoning: "Maximum protocol repair retries exceeded." };
  }

  private simplifyMap(map: any) {
    if (!map || !map.elements) return { url: map?.url, title: map?.title, elements: [] };
    return {
      url: map.url,
      title: map.title,
      elements: map.elements
        .filter((el: any) => 
          (el.role !== "generic" || el.sel) && 
          (el.text || el.sel || el.id)
        )
        .slice(0, 30)
        .map((el: any) => ({
          tid: el.tid,
          role: el.role,
          text: (el.text || "").slice(0, 60),
          sel: el.sel || undefined,
        })),
    };
  }

  async generateStrategicPlan(requirement: string, map: any): Promise<any> {
    const tacticalView = JSON.stringify(this.simplifyMap(map).elements, null, 2);
    
    const prompt = `# Strategic Mission Planning Protocol (SMPP-1.0)
    
You are the Lead Architect of the Sovereign Runtime. Your mission is to decompose a high-level user requirement into a Directed Acyclic Graph (DAG) of execution nodes.

## PRIMARY REQUIREMENT
"${requirement}"

## LANDING PAGE CONTEXT
* URL: ${map.url}
* Tactical Zones: ${tacticalView}

## PLANNING DIRECTIVES
1. **Node Decomposition:** Break the mission into logical phases: 'authentication', 'navigation', 'interaction', 'validation'.
2. **Signal-Based Branching:** Define transitions (edges) based on runtime signals: 'SUCCESS', 'FAILURE', 'MFA_REQUIRED', 'ELEMENT_MISSING'.
3. **Recovery Routing:** ALWAYS include a 'NODE_RECOVERY' node and edges that point to it on 'FAILURE' or 'ELEMENT_MISSING' signals.
4. **Boost Keywords:** For each node, provide 5-8 semantic keywords to help the Candidate Generator prioritize UI elements (e.g., "login", "email" for auth).

Respond EXCLUSIVELY with a JSON object matching the MissionPlan schema.`;

    const strategicSchema = {
      type: "object",
      properties: {
        planId: { type: "string" },
        requirement: { type: "string" },
        nodes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              phaseId: { type: "string" },
              label: { type: "string" },
              phaseType: { type: "string", enum: ["authentication", "navigation", "interaction", "validation", "recovery"] },
              targetStage: { type: "string" },
              requirement: { type: "string" },
              stepBudget: { type: "number" },
              expectedOutcome: { type: "string" },
              extraBoostKeywords: { type: "array", items: { type: "string" } }
            },
            required: ["phaseId", "label", "phaseType", "targetStage", "requirement", "stepBudget", "expectedOutcome"]
          }
        },
        edges: {
          type: "array",
          items: {
            type: "object",
            properties: {
              fromNodeId: { type: "string" },
              toNodeId: { type: "string" },
              triggerSignal: { type: "string" },
              priority: { type: "number" }
            },
            required: ["fromNodeId", "toNodeId", "triggerSignal", "priority"]
          }
        },
        entryNodeId: { type: "string" }
      },
      required: ["planId", "requirement", "nodes", "edges", "entryNodeId"]
    };

    const MAX_RETRIES = 3;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await this.client.chat({
          model: "command-r7b-12-2024",
          message: prompt,
          responseFormat: { 
            type: "json_object",
            schema: strategicSchema 
          },
        });

        const result = JSON.parse(response.text || "{}");
        (result as any).usage = {
            inputTokens: response.meta?.tokens?.inputTokens || 0,
            outputTokens: response.meta?.tokens?.outputTokens || 0,
            totalTokens: (response.meta?.tokens?.inputTokens || 0) + (response.meta?.tokens?.outputTokens || 0)
        };

        return result;
      } catch (error: any) {
        const isRateLimit = error?.statusCode === 429 || error?.message?.includes("429");
        if (isRateLimit && attempt < MAX_RETRIES) {
          const waitMs = 15000 * attempt;
          console.warn(`[Brain/SMPP] Strategic backoff. Pausing ${waitMs / 1000}s...`);
          await new Promise(res => setTimeout(res, waitMs));
          continue;
        }
        throw error;
      }
    }
  }
}

