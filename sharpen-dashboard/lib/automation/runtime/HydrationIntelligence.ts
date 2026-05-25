import { Page } from "playwright";

export interface StabilityMetrics {
  domMutationVelocity: number;
  layoutShiftScore: number;
  pendingNetworkRequests: number;
}

export class HydrationIntelligence {
  private page: Page;
  private pendingRequests: number = 0;

  constructor(page: Page) {
    this.page = page;
    this.attachNetworkListeners();
  }

  private attachNetworkListeners() {
    this.page.on('request', () => this.pendingRequests++);
    this.page.on('requestfinished', () => this.pendingRequests = Math.max(0, this.pendingRequests - 1));
    this.page.on('requestfailed', () => this.pendingRequests = Math.max(0, this.pendingRequests - 1));
  }

  public async getStabilityMetrics(): Promise<StabilityMetrics> {
    const browserMetrics = await this.page.evaluate(() => {
      const w = window as any;
      if (w.__sovereign_mutations === undefined) {
        w.__sovereign_mutations = 0;
        const observer = new MutationObserver(() => { w.__sovereign_mutations++; });
        observer.observe(document.body, { childList: true, subtree: true, attributes: true });
        
        w.__sovereign_layout_shifts = 0;
        try {
          const po = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              w.__sovereign_layout_shifts += (entry as any).value;
            }
          });
          po.observe({ type: 'layout-shift', buffered: true });
        } catch(e) {}
      }
      const mutations = w.__sovereign_mutations;
      const layoutShifts = w.__sovereign_layout_shifts;
      // Reset for next check
      w.__sovereign_mutations = 0;
      w.__sovereign_layout_shifts = 0;
      return { domMutationVelocity: mutations, layoutShiftScore: layoutShifts };
    });

    return {
      ...browserMetrics,
      pendingNetworkRequests: this.pendingRequests
    };
  }

  public async waitForStability(timeoutMs = 10000, abortOnUrlChange = true): Promise<void> {
    let stableTime = 0;
    const pollInterval = 100;
    const initialUrl = this.page.url();
    let totalTime = 0;

    while (stableTime < 500 && totalTime < timeoutMs) {
      if (abortOnUrlChange && this.page.url() !== initialUrl) {
        console.warn("HydrationIntelligence: Stability wait aborted due to route change.");
        return;
      }

      const metrics = await this.getStabilityMetrics();
      if (metrics.domMutationVelocity < 5 && metrics.pendingNetworkRequests === 0 && metrics.layoutShiftScore < 0.05) {
        stableTime += pollInterval;
      } else {
        stableTime = 0;
      }
      await this.page.waitForTimeout(pollInterval);
      totalTime += pollInterval;
    }
  }
}
