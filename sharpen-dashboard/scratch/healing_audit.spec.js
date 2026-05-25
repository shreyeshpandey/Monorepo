// TestMagic | Autonomous Healing Audit Target
// This file represents a brittle test that will be patched by the Neuro-Heal engine.

import { test, expect } from '@playwright/test';

test('Elite Authentication Flow', async ({ page }) => {
  await page.goto('https://example.com/login');
  
  // This is the brittle selector we expect the AI to identify and fix
  await page.click('button:has-text("Sign In")'); 
  
  await expect(page).toHaveURL(/dashboard/);
});
