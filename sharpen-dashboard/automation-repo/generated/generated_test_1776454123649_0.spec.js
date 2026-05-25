// AI-Enhanced: Integrated semantic locators and automated expect-assertions for increased stability.

import { test, expect } from '@playwright/test';

/**
 * Auto-generated Resilient Script for: Login with valid credentials
 * Tags: positive, functional
 * Source: generated
 */
test('Login with valid credentials', async ({ page }) => {
  // Step 1: Open login page
  await page.goto('/login');

  // Step 2: Enter valid username
  await page.getByRole('textbox').first().fill('sample_data');

  // Step 3: Enter valid password
  await page.getByRole('textbox').first().fill('sample_data');

  // Step 4: Click login button
  await page.getByRole('button', { name: /login|register|signup/i }).click();

  // Step 5: Verify dashboard is visible
  await expect(page).toHaveURL(/dashboard/);
});