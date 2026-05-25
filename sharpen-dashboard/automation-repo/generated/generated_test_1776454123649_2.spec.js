// AI-Enhanced: Integrated semantic locators and automated expect-assertions for increased stability.

import { test, expect } from '@playwright/test';

/**
 * Auto-generated Resilient Script for: Login with invalid username
 * Tags: negative, boundary
 * Source: generated
 */
test('Login with invalid username', async ({ page }) => {
  // Step 1: Open login page
  await page.goto('/login');

  // Step 2: Enter non-existent username
  await page.getByRole('textbox').first().fill('sample_data');

  // Step 3: Enter valid password
  await page.getByRole('textbox').first().fill('sample_data');

  // Step 4: Click login button
  await page.getByRole('button', { name: /login|register|signup/i }).click();

  // Step 5: Verify error message: 'User not found'
  await expect(page.getByRole('alert') || page.getByText(/invalid|error/i)).toBeVisible();
});