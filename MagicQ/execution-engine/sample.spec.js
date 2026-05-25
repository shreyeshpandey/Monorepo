const { test, expect } = require('@playwright/test');

test('basic login flow', async ({ page }) => {
  await page.goto('https://example.com/login');
  
  // These are example steps
  // await page.fill('#username', 'testuser');
  // await page.fill('#password', 'password');
  // await page.click('#login-button');
  
  await expect(page).toHaveTitle(/.*Example.*/);
});
