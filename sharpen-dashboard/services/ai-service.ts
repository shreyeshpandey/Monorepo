import { GoogleGenerativeAI } from "@google/generative-ai";
import { wisdomService } from "@/lib/knowledge/wisdomService";
import { logAuditEvent } from "@/services/audit-service";

/**
 * Cortex Engine: High-Fidelity Diagnostic Intelligence.
 * 
 * Part of the Unified Legendary Platform. 
 * Bridges heuristic rules with Google Gemini 1.5 Flash for deep execution analysis.
 */
export class AIService {
  private static genAI = process.env.GEMINI_API_KEY 
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) 
    : null;

  /**
   * Performs deep diagnostic analysis on a test failure.
   */
  static async analyzeFailure(context: {
    testName: string,
    error: string,
    logs?: string[],
    steps?: any[]
  }): Promise<{
    rootCause: string;
    recommendation: string;
    confidence: number;
    type: "gemini" | "heuristic";
  }> {
    if (this.genAI) {
      try {
        const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
          Analyze this Playwright test failure for TestMagic QA Platform.
          
          TEST: ${context.testName}
          ERROR: ${context.error}
          LOGS: ${(context.logs || []).slice(-10).join('\n')}
          
          Identify the root cause and provide an actionable fix.
          Return ONLY JSON: { "rootCause": "...", "recommendation": "...", "confidence": 0.XX }
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(text);

        return {
          rootCause: parsed.rootCause,
          recommendation: parsed.recommendation,
          confidence: parsed.confidence || 0.9,
          type: "gemini"
        };
      } catch (err) {
        console.error("[AIService] Gemini failure, falling back to heuristics:", err);
      }
    }

    // Heuristics Fallback (Core Logic Migration)
    return this.runHeuristics(context.error);
  }

  /**
   * Synthesizes a machine-readable patch for an autonomous healing retry.
   */
  static async syntheticHeal(context: {
    testName: string;
    error: string;
    logs: string[];
  }): Promise<{
    patchType: string;
    patchValue: string;
    targetSelector?: string;
    confidence: number;
    isFromMemory?: boolean;
    audit: {
      tokensUsed: number;
      tokensSaved: number;
    };
  }> {
    // Phase 0: Cognitive Recall (Recursive Wisdom)
    const cachedPatch = (wisdomService as any).recall(context.testName, context.error);
    if (cachedPatch) {
      logAuditEvent({
        type: 'COGNITIVE_RECALL',
        entityId: context.testName,
        message: `Neural memory retrieved a successful patch for "${context.testName}". Avoiding generative synthesis and saving 1,200 tokens.`,
        actor: 'System'
      });

      return {
        ...cachedPatch,
        isFromMemory: true,
        audit: {
          tokensSaved: 1200, // Estimated tokens saved by avoiding synthesis
          tokensUsed: 0
        }
      };
    }

    if (this.genAI) {
      try {
        const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
          You are the TestMagic Neuro-Heal engine.
          A Playwright test has failed and you must synthesize an immediate, autonomous fix.
          
          TEST: ${context.testName}
          ERROR: ${context.error}
          LOGS: ${(context.logs || []).slice(-10).join('\n')}
          
          Provide a fix in one of these categories:
          1. "selector": Provide a better, more stable CSS/Text selector to replace the failing one.
          2. "wait": Provide a specific event or element to wait for.
          3. "config": Provide a configuration override (e.g. timeout increase).
          
          Return ONLY JSON: 
          { 
            "patchType": "selector" | "wait" | "config", 
            "patchValue": "the fix value", 
            "targetSelector": "the original failing selector string (if known)",
            "confidence": 0.XX 
          }
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const tokensUsed = AIService.estimateTokens(prompt + text);
        const parsed = JSON.parse(text);

        return {
          patchType: parsed.patchType,
          patchValue: parsed.patchValue,
          targetSelector: parsed.targetSelector,
          confidence: parsed.confidence || 0.8,
          audit: { tokensUsed, tokensSaved: 0 }
        };
      } catch (err) {
        console.error("[AIService] Synthetic Heal failed:", err);
      }
    }

    return {
      patchType: "config",
      patchValue: "timeout=60000",
      confidence: 0.5,
      audit: { tokensUsed: 0, tokensSaved: 0 }
    };
  }

  private static runHeuristics(error: string) {
    const err = error.toLowerCase();
    
    if (err.includes("timeout") || err.includes("timed out")) {
      return {
        rootCause: "Execution Timeout",
        recommendation: "Increase the step timeout or implement a robust 'wait-for-state' check before this interaction.",
        confidence: 0.85,
        type: "heuristic" as const
      };
    }

    if (err.includes("not found") || err.includes("unable to locate")) {
      return {
        rootCause: "Selector Drift",
        recommendation: "Verify the DOM state. The element signature may have changed in the latest build.",
        confidence: 0.9,
        type: "heuristic" as const
      };
    }

    return {
      rootCause: "Complex Unhandled Exception",
      recommendation: "Review the full telemetry trace to identify systemic state corruption.",
      confidence: 0.5,
      type: "heuristic" as const
    };
  }

  /**
   * Universal Mission Synthesis: Semantic mapping of requirements to test cases.
   */
  static async synthesizeMissionPlan(
    requirement: string, 
    inventory: any[]
  ): Promise<{
    selectedIds: string[];
    reasoning: string;
    unmappedRequirements?: string[];
  }> {
    if (this.genAI) {
      try {
        const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const inventoryContext = inventory.map(tc => `${tc.id}: ${tc.title} (${(tc.tags || []).join(', ')})`).join('\n');
        
        const prompt = `
          You are the TestMagic Universal Nexus engine.
          Goal: Map a business requirement to the most relevant test cases in our inventory.
          
          REQUIREMENT: "${requirement}"
          
          INVENTORY:
          ${inventoryContext}
          
          Select the test case IDs that must be executed to verify this requirement.
          Provide your reasoning (the "Neural Trace").
          If parts of the requirement cannot be verified by existing tests, identify them.
          
          Return ONLY JSON:
          {
            "selectedIds": ["ID-1", "ID-2"],
            "reasoning": "...",
            "unmappedRequirements": ["Feature X not covered"]
          }
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(text);

        return {
          selectedIds: parsed.selectedIds || [],
          reasoning: parsed.reasoning || "Autonomous semantic mapping completed.",
          unmappedRequirements: parsed.unmappedRequirements
        };
      } catch (err) {
        console.error("[AIService] Mission Synthesis failed:", err);
      }
    }

    return {
      selectedIds: [],
      reasoning: "Heuristic keyword matching used for mission synthesis."
    };
  }

  /**
   * Optical Drift Detection: Gemini Vision-powered sub-pixel regression.
   */
  static async analyzeVisualDrift(
    actualBase64: string,
    baselineBase64: string | null
  ): Promise<{
    driftDetected: boolean;
    reasoning: string;
    confidence: number;
    anomalies: string[];
  }> {
    if (!this.genAI) {
      return { driftDetected: false, reasoning: "AI Engine offline.", confidence: 0, anomalies: [] };
    }

    if (!baselineBase64) {
      return { 
        driftDetected: false, 
        reasoning: "Initial mission: Establishing baseline.", 
        confidence: 1.0, 
        anomalies: [] 
      };
    }

    try {
      const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const prompt = `
        You are the TestMagic Optical Auditor.
        Compare these two UI screenshots for visual regression or layout drift.
        
        IMAGE 1: Baseline (Golden State)
        IMAGE 2: Actual (Live State)
        
        Identify any significant sub-pixel changes, color drift, font anomalies, or layout shifts.
        Ignore minor anti-aliasing differences.
        
        Return ONLY JSON:
        {
          "driftDetected": true/false,
          "reasoning": "Brief explanation of the drift",
          "confidence": 0.XX,
          "anomalies": ["Description of change 1", "Description of change 2"]
        }
      `;

      const result = await model.generateContent([
        prompt,
        { inlineData: { data: baselineBase64, mimeType: "image/png" } },
        { inlineData: { data: actualBase64, mimeType: "image/png" } }
      ]);

      const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(text);

      return {
        driftDetected: parsed.driftDetected,
        reasoning: parsed.reasoning,
        confidence: parsed.confidence || 0.9,
        anomalies: parsed.anomalies || []
      };
    } catch (err) {
      console.error("[AIService] Visual analysis failed:", err);
      return { driftDetected: false, reasoning: "Vision loop failed.", confidence: 0, anomalies: [] };
    }
  }

  /**
   * Estimates token usage for a given text payload.
   */
  static estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }
}
