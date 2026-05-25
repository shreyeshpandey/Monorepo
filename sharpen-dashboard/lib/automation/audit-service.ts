import fs from "fs";
import path from "path";
import { createHash } from "crypto";
import { ExecutionEvent } from "./sovereign-engine";
import { FailureType } from "./runtime/TacticalMemoryEngine";

export interface MissionChronicle {
  missionId: string;
  requirement: string;
  url: string;
  startTime: string;
  endTime?: string;
  status: "success" | "failed" | "running";
  events: ExecutionEvent[];
  
  // Financial Telemetry (Phase 9)
  totalTokens: number;
  totalCost: number; // in USD
  failureBreakdown: Record<string, number>;
  
  // Integrity Seal
  integrityHash?: string;
  isCompromised?: boolean;
}

/**
 * AuditService: The Sovereign Ledger.
 * Persists mission logs for compliance and diagnostic review.
 */
export class AuditService {
  private baseDir: string;

  constructor() {
    this.baseDir = path.join(process.cwd(), "data", "chronicles");
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  async startMission(missionId: string, requirement: string, url: string): Promise<MissionChronicle> {
    const chronicle: MissionChronicle = {
      missionId,
      requirement,
      url,
      startTime: new Date().toISOString(),
      status: "running",
      events: [],
      totalTokens: 0,
      totalCost: 0,
      failureBreakdown: {}
    };
    await this.saveChronicle(chronicle);
    return chronicle;
  }

  private calculateCost(inputTokens: number, outputTokens: number): number {
    // Rates based on Command-R (per 1M tokens)
    const INPUT_RATE = 0.15 / 1000000;
    const OUTPUT_RATE = 0.60 / 1000000;
    return (inputTokens * INPUT_RATE) + (outputTokens * OUTPUT_RATE);
  }

  async logEvent(missionId: string, event: ExecutionEvent) {
    const chronicle = await this.getChronicle(missionId);
    if (chronicle) {
      // Track usage if available
      if (event.metadata?.usage) {
        const usage = event.metadata.usage;
        chronicle.totalTokens += usage.totalTokens;
        chronicle.totalCost += this.calculateCost(usage.inputTokens, usage.outputTokens);
      }

      // Track failure types
      if (event.metadata?.failureType) {
        const ft = event.metadata.failureType;
        chronicle.failureBreakdown[ft] = (chronicle.failureBreakdown[ft] || 0) + 1;
      }

      chronicle.events.push(event);
      await this.saveChronicle(chronicle);
    }
  }

  async endMission(missionId: string, status: "success" | "failed") {
    const chronicle = await this.getChronicle(missionId);
    if (chronicle) {
      chronicle.status = status;
      chronicle.endTime = new Date().toISOString();
      
      // Seal the chronicle with an integrity hash
      chronicle.integrityHash = this.generateIntegrityHash(chronicle);
      
      await this.saveChronicle(chronicle);
    }
  }

  public generateIntegrityHash(chronicle: MissionChronicle): string {
    const content = JSON.stringify({
        missionId: chronicle.missionId,
        events: chronicle.events.map(e => ({ m: e.message, t: e.timestamp }))
    });
    return createHash("sha256").update(content).digest("hex");
  }

  async getChronicle(missionId: string): Promise<MissionChronicle | null> {
    const filePath = path.join(this.baseDir, `${missionId}.json`);
    if (!fs.existsSync(filePath)) return null;
    try {
        const raw = fs.readFileSync(filePath, "utf-8");
        const chronicle = JSON.parse(raw) as MissionChronicle;
        
        // Audit Verification: Check if compromised
        if (chronicle.integrityHash && chronicle.status !== 'running') {
            const currentHash = this.generateIntegrityHash(chronicle);
            chronicle.isCompromised = currentHash !== chronicle.integrityHash;
        }
        
        return chronicle;
    } catch {
        return null;
    }
  }

  async listChronicles(): Promise<MissionChronicle[]> {
    const files = fs.readdirSync(this.baseDir);
    const chronicles: MissionChronicle[] = [];

    for (const file of files) {
      if (file.endsWith(".json")) {
        const missionId = file.replace(".json", "");
        const chronicle = await this.getChronicle(missionId);
        if (chronicle) {
          chronicles.push(chronicle);
        }
      }
    }

    return chronicles.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }

  private async saveChronicle(chronicle: MissionChronicle) {
    const filePath = path.join(this.baseDir, `${chronicle.missionId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(chronicle, null, 2));
  }
}
