import { spawn } from "child_process";
import path from "path";
import { BrainService } from "./brain-service";

export interface ExecutionEvent {
  level: "info" | "neural" | "critical";
  message: string;
  subtext?: string;
  reasoning?: string;
  timestamp: string;
  screenshot?: string;
}

/**
 * VibiumRunner: The Sovereign CLI Orchestrator.
 * Now using a dynamic BrainService for autonomous reasoning.
 */
export class VibiumRunner {
  private url: string;
  private requirement: string;
  private onEvent: (event: ExecutionEvent) => void;
  private vibiumPath: string;
  private brain: BrainService;

  constructor(url: string, requirement: string, onEvent: (event: ExecutionEvent) => void) {
    this.url = url;
    this.requirement = requirement.toLowerCase();
    this.onEvent = onEvent;
    this.vibiumPath = path.join(process.cwd(), "node_modules", ".bin", "vibium.cmd");
    this.brain = new BrainService();
  }

  private log(level: "info" | "neural" | "critical", message: string, subtext?: string, screenshot?: string, reasoning?: string) {
    this.onEvent({
      level,
      message,
      subtext,
      reasoning,
      timestamp: new Date().toLocaleTimeString(),
      screenshot
    });
  }

  private async runCommand(args: string[]): Promise<any> {
    return new Promise((resolve, reject) => {
      // Using Native Pipe Protocol (stdin/stdout) for maximum Windows stability
      const child = spawn(this.vibiumPath, [...args, "-v"], {
        shell: true,
        env: {
          ...process.env,
          VIBIUM_DEBUG: "1"
        }
      });
      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (data) => stdout += data);
      child.stderr.on("data", (data) => stderr += data);

      child.on("close", (code) => {
        if (code !== 0) {
          reject(new Error(stderr || stdout));
        } else {
          resolve(stdout.trim());
        }
      });
    });
  }

  async execute() {
    this.log("info", "Sovereign Intelligence: Initializing Real-Time Engine...", "Fresh Visible Session");

    try {
      // 0. Ensure no headless daemons are lingering
      try { await this.runCommand(["daemon", "stop"]); } catch (e) { /* ignore */ }

      // 1. Navigation
      this.log("neural", `Navigating to: ${this.url}`, "Using High-Speed Native Pipe...");
      await this.runCommand(["go", this.url]);
      this.log("info", "Connection established.", "Target reached successfully.");

      // 2. Initial Capture
      this.log("neural", "Capturing live visual state...", "Generating Nexus Snapshot");
      const screenshot = await this.runCommand(["screenshot"]);
      this.log("info", "Visual state ingested.", "Snapshot synchronized", screenshot);

      // 4. Dynamic Reasoning Loop (The Brain)
      this.log("neural", "Initializing Dynamic Reasoning...", "Autonomous Intelligence Active");

      let steps = 0;
      const MAX_STEPS = 10;
      let isDone = false;

      while (!isDone && steps < MAX_STEPS) {
        steps++;
        this.log("neural", `Reasoning Step ${steps}...`, "Analyzing semantic landscape");

        const currentMapStr = await this.runCommand(["map", "--json"]);
        let currentMap;
        try { currentMap = JSON.parse(currentMapStr); } catch (e) { break; }

        const decision = await this.brain.think(this.requirement, currentMap);
        this.log("info", `Decision: ${decision.action.toUpperCase()}`, decision.target || "", undefined, decision.reasoning);

        if (decision.action === "completed") {
          isDone = true;
          this.log("info", "Mission Goal Achieved.", "Goal reached state");
        } else if (decision.action === "click") {
          try {
            await this.runCommand(["click", `"${decision.target}"`]);
          } catch (e: any) {
            this.log("neural", `Click failed on "${decision.target}". Re-analyzing...`, "Brain will try alternate strategy");
          }
        } else if (decision.action === "type") {
          try {
            await this.runCommand(["type", `"${decision.target}"`, `"${decision.value}"`]);
          } catch (e: any) {
            this.log("neural", `Type failed on "${decision.target}". Re-analyzing...`, "Brain will try alternate strategy");
          }
        } else if (decision.action === "scroll") {
          await this.runCommand(["scroll", "down", "--amount", "10"]);
        } else if (decision.action === "wait") {
          await this.runCommand(["sleep", "2000"]);
        } else if (decision.action === "error") {
          throw new Error(decision.reasoning);
        }

        // Capture visual feedback after each step
        const feedbackScreenshot = await this.runCommand(["screenshot"]);
        this.log("neural", "Observation updated.", `Step ${steps} feedback ingested`, feedbackScreenshot);
      }

      if (steps >= MAX_STEPS) {
        this.log("critical", "Mission Suspended", "Maximum autonomous steps reached");
      }

      // 5. Final State & Visual Exercise
      this.log("neural", "Performing visual exercise...", "Executing autonomous scroll-down");
      await this.runCommand(["scroll", "down", "--amount", "10"]);

      const finalScreenshot = await this.runCommand(["screenshot"]);
      this.log("info", "Mission Sequence Complete.", "Integrity: 100%", finalScreenshot);

    } catch (error: any) {
      this.log("critical", "MISSION ABORTED: Engine Failure", error.message);
      throw error;
    }
  }
}
