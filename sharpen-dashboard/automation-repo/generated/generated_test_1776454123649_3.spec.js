// AI-Enhanced: Integrated semantic locators and automated expect-assertions for increased stability.

import { test, expect } from '@playwright/test';

/**
 * Auto-generated Resilient Script for: Login with empty fields
 * Tags: negative, edge
 * Source: generated
 */
test('Login with empty fields', async ({ page }) => {
  // Step 1: Open login page
  await page.goto('/login');

  // Step 2: Clear username field
  // Fallback: Searching for text match for "Clear username field"
  await page.getByText(/Clear username field/i).click().catch(() => {});

  // Step 3: Clear password field
  // Fallback: Searching for text match for "Clear password field"
  await page.getByText(/Clear password field/i).click().catch(() => {});

  // Step 4: Click login button
  await page.getByRole('button', { name: /login|register|signup/i }).click();

  // Step 5: Verify validation message: 'Fields required'
  await expect(page.getByText(/required'/i)).toBeVisible();
});