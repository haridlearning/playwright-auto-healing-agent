import { test, expect } from '@playwright/test';
import { AutoHealer } from '../utils/auto-healer.js';
import { login, dashboard } from '../selectors.js';

/**
 * Example test demonstrating auto-healing capabilities
 * 
 * When a selector fails, the auto-healer will:
 * 1. Capture the failure context to healing-report.json
 * 2. Cursor Agent can then read and fix the selector
 * 3. Re-run the test to verify the fix
 */
test.describe('Auto-Healing Example Tests', () => {
  let healer;

  test.beforeEach(async ({ page }) => {
    healer = new AutoHealer(page);
    // Navigate to your application
    // await page.goto('https://example.com');
  });

  test('Login with auto-healing', async ({ page }) => {
    // Example: Navigate to login page
    // await page.goto('https://example.com/login');
    
    // Using auto-healer for critical actions
    // If these fail, context will be saved to healing-report.json
    
    // await healer.fill(login.usernameInput, 'testuser', 'Username Input');
    // await healer.fill(login.passwordInput, 'password123', 'Password Input');
    // await healer.click(login.loginButton, 'Login Button');
    
    // Wait for navigation or element
    // await healer.waitFor(dashboard.welcomeMessage, 'Welcome Message');
    
    // Verify success
    // await expect(page.locator(dashboard.welcomeMessage)).toBeVisible();
  });

  test('Direct selector usage with healOrReport', async ({ page }) => {
    const { healOrReport } = await import('../utils/auto-healer.js');
    
    // Example of using healOrReport directly for custom actions
    // await healOrReport(
    //   page,
    //   'Search Input',
    //   'input[type="search"]',
    //   async () => {
    //     await page.locator('input[type="search"]').fill('test query');
    //     await page.locator('button[type="submit"]').click();
    //   }
    // );
  });

  test('Standard Playwright test (for comparison)', async ({ page }) => {
    // This is a standard test without auto-healing
    // If this fails, you'll need to manually debug
    
    // await page.goto('https://example.com');
    // await page.locator(login.usernameInput).fill('testuser');
    // await page.locator(login.passwordInput).fill('password123');
    // await page.locator(login.loginButton).click();
  });
});
