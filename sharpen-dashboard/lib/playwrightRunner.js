import { chromium } from "playwright";

function formatDuration(durationMs) {
  return `${Math.max(1, Math.round(durationMs / 1000))}s`;
}

function createLog(message) {
  return `[${new Date().toISOString()}] ${message}`;
}

async function runTests() {
  const logs = [];
  const results = [];
  const startedAt = Date.now();
  let browser;

  try {
    logs.push(createLog("Launching Chromium browser..."));
    browser = await chromium.launch({ headless: true });

    logs.push(createLog("Browser launched successfully."));
    logs.push(createLog("Creating isolated browser context..."));
    const context = await browser.newContext();
    const page = await context.newPage();

    logs.push(createLog("Opening a new page for test execution..."));
    logs.push(createLog("Navigating to page: https://example.com"));
    await page.goto("https://example.com", { waitUntil: "domcontentloaded" });

    logs.push(createLog("Page loaded. Waiting for key content to appear..."));
    await page.getByRole("heading", { name: /example domain/i }).waitFor();

    const moreInfoLink = page.getByRole("link", { name: /more information/i });
    const linkCount = await moreInfoLink.count();

    if (linkCount > 0) {
      logs.push(createLog('Clicking element: "More information" link'));
      await moreInfoLink.first().click();
      logs.push(createLog("Click completed successfully."));
    } else {
      logs.push(createLog('No clickable element found for "More information". Skipping click step.'));
    }

    const durationMs = Date.now() - startedAt;
    results.push({
      name: "Sample Test",
      status: "passed",
      duration: formatDuration(durationMs),
    });

    logs.push(createLog("Assertions finished without errors."));
    logs.push(createLog("Test completed."));

    return {
      success: true,
      logs,
      results,
    };
  } catch (error) {
    const durationMs = Date.now() - startedAt;
    const message = error instanceof Error ? error.message : "Unknown Playwright error";

    logs.push(createLog(`Test execution failed: ${message}`));
    results.push({
      name: "Sample Test",
      status: "failed",
      duration: formatDuration(durationMs),
    });

    return {
      success: false,
      logs,
      results,
    };
  } finally {
    if (browser) {
      logs.push(createLog("Closing browser..."));
      await browser.close();
    }
  }
}

export {
  runTests,
};
