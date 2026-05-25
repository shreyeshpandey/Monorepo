import { Browser, BrowserContext, Page } from "playwright";
import { BrainAction } from "../brain-service";

export interface RuntimeState {
  navigationEpoch: number;
  hydrationEpoch: number;
  domEpoch: number;
  runtimeConfidenceScore: number;
  activeFrameTree: string[];
  lastStableUrl: string;
}

export class SessionOrchestrator {
  private browser: Browser;
  private context: BrowserContext;
  private page: Page;
  public state: RuntimeState;

  constructor(browser: Browser, context: BrowserContext, page: Page) {
    this.browser = browser;
    this.context = context;
    this.page = page;
    this.state = {
      navigationEpoch: 0,
      hydrationEpoch: 0,
      domEpoch: 0,
      runtimeConfidenceScore: 1.0,
      activeFrameTree: [],
      lastStableUrl: page.url()
    };
    this.attachTelemetry();
  }

  /**
   * DWP-1.0: Hydrates the session state from a persisted runtime state.
   */
  public hydrate(state: RuntimeState) {
    this.state = state;
  }

  private attachTelemetry() {
    this.page.on('close', () => this.handlePageClose());
    this.page.on('crash', () => this.handlePageCrash());
    this.page.on('framenavigated', (frame) => {
      if (frame === this.page.mainFrame()) {
        this.state.navigationEpoch++;
        this.state.domEpoch++;
        this.state.lastStableUrl = this.page.url();
      }
    });
    this.page.on('domcontentloaded', () => {
      this.state.domEpoch++;
    });
  }

  public getPage(): Page {
    return this.page;
  }

  public incrementDomEpoch() {
    this.state.domEpoch++;
  }

  public incrementHydrationEpoch() {
    this.state.hydrationEpoch++;
  }
  
  public decreaseConfidence() {
    this.state.runtimeConfidenceScore = Math.max(0.1, this.state.runtimeConfidenceScore - 0.2);
  }

  private handlePageClose() {
    console.warn("SessionOrchestrator: Page closed unexpectedly. In a production cloud environment, this triggers auto-recovery.");
  }

  private handlePageCrash() {
    console.warn("SessionOrchestrator: Page crashed.");
  }

  /**
   * Sovereign Interaction Layer
   * ===========================
   * Executes tactical decisions with multiple fallback strategies.
   */
  public async interact(decision: BrainAction) {
    const action = decision.action.toUpperCase();
    
    if (action === "WAIT") {
        await this.page.waitForTimeout(parseInt(decision.value || "2000"));
        return;
    }

    if (action === "GO_BACK") {
        await this.page.goBack();
        return;
    }

    if (action === "SCROLL") {
        await this.page.evaluate(() => window.scrollBy(0, 500));
        return;
    }

    if (!decision.target) {
        if (action === "COMPLETED" || action === "ERROR") return;
        throw new Error(`Execution Fault: Action ${action} requires a target TID.`);
    }

    // Locate element via TID attribute (assigned by getSemanticMap)
    const selector = `[data-tid="${decision.target}"], #${decision.target}, .${decision.target}`;
    const locator = this.page.locator(selector).first();

    try {
        await locator.waitFor({ state: 'visible', timeout: 5000 });
    } catch (e) {
        // Fallback: search by text if TID attribute isn't directly on the element
        if (decision.targetText) {
            const textLocator = this.page.getByText(decision.targetText).first();
            try {
                await textLocator.waitFor({ state: 'visible', timeout: 2000 });
                // If found by text, proceed with that locator
                return await this.executeAtomicAction(textLocator, action, decision.value);
            } catch (inner) {
                throw new Error(`Target not found: ${decision.target} (${decision.targetText})`);
            }
        }
        throw new Error(`Target not found: ${decision.target}`);
    }

    await this.executeAtomicAction(locator, action, decision.value);
  }

  private async executeAtomicAction(locator: any, action: string, value?: string) {
    if (action === "CLICK") {
        try {
            await locator.click({ timeout: 3000, force: true });
        } catch (e) {
            console.warn(`Native click failed for ${action}. Falling back to JS dispatch.`);
            await locator.evaluate((el: HTMLElement) => el.click());
        }
    } else if (action === "TYPE") {
        await locator.fill(""); // Clear first
        await locator.type(value || "", { delay: 50 });
        await this.page.keyboard.press("Enter");
    }

    this.state.domEpoch++;
    this.state.hydrationEpoch++;
  }
}
