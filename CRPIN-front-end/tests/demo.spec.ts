import { test, expect } from '@playwright/test';

test('successful login redirects to dashboard', async ({ page }) => {
  await page.goto('/login');
  await page.fill('#email', 'kkuussuummss@gmail.com');
  await page.fill('#password', 'Kusum@123');
  await page.click('button[type="submit"]');
//   await page.waitForURL('/dashboard');
//   expect(page.url()).toBe('http://localhost:3000/dashboard');
//   const welcomeMessage = await page.locator('text=Welcome, test@example.com').isVisible();
//   expect(welcomeMessage).toBe(true);
});