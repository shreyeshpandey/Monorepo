// AI-Enhanced: Integrated semantic locators and automated expect-assertions for increased stability.

import { test, expect } from '@playwright/test';

/**
 * Auto-generated Resilient Script for: Login with invalid password
 * Tags: negative, boundary
 * Source: generated
 */
test('Login with invalid password', async ({ page }) => {
  // Step 1: Open login page
  await page.goto('/login');

  // Step 2: Enter valid username
  await page.getByRole('textbox').first().fill('sample_data');

  // Step 3: Enter random incorrect password
  await page.getByRole('textbox').first().fill('sample_data');

  // Step 4: Click login button
  await page.getByRole('button', { name: /login|register|signup/i }).click();

  // Step 5: Verify error message: 'Invalid credentials'
  await expect(page.getByRole('alert') || page.getByText(/invalid|error/i)).toBeVisible();
});