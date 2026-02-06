import { test, expect } from '@playwright/test';
import { AutoHealer } from '../utils/auto-healer.js';
import { amazon } from '../selectors.js';

/**
 * Amazon Navigation Tests - Auto-Healing Demo
 * 
 * These tests verify Amazon's navigation elements.
 * Navigation selectors can change when Amazon updates their header.
 * 
 * When a test fails:
 * 1. Auto-healer captures failure context
 * 2. Run: npm run heal:mcp
 * 3. Ask Cursor: "Heal the failure using MCP Playwright"
 */
test.describe('Amazon Navigation - Auto-Healing Demo', () => {
  let healer;

  test.beforeEach(async ({ page }) => {
    healer = new AutoHealer(page);
    await page.goto('https://www.amazon.com');
    await page.waitForLoadState('networkidle');
  });

  test('should display Amazon logo', async ({ page }) => {
    // Logo selector may fail if Amazon changes their branding
    await healer.waitFor(
      amazon.logo,
      'Amazon Logo',
      { timeout: 5000 }
    );
    
    const logo = page.locator(amazon.logo);
    await expect(logo).toBeVisible();
  });

  test('should access account menu', async ({ page }) => {
    // Account menu selector may fail
    await healer.waitFor(
      amazon.accountMenu,
      'Account & Lists Menu',
      { timeout: 5000 }
    );
    
    // Hover or click on account menu
    await page.hover(amazon.accountMenu);
    
    // Wait for dropdown to appear (if it does)
    await page.waitForTimeout(1000);
    
    // Verify menu is visible
    const accountMenu = page.locator(amazon.accountMenu);
    await expect(accountMenu).toBeVisible();
  });

  test('should navigate to sign in page', async ({ page }) => {
    // Click sign in button - selector may fail
    await healer.click(
      amazon.signInButton,
      'Sign In Button'
    );
    
    // Verify we're on sign in page
    await page.waitForURL(/.*signin.*/);
    
    // Verify email input is present - selector may fail
    await healer.waitFor(
      amazon.emailInput,
      'Email Input on Sign In Page',
      { timeout: 10000 }
    );
  });
});
