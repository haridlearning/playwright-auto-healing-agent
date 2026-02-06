import { test, expect } from '@playwright/test';
import { AutoHealer } from '../utils/auto-healer.js';
import { login } from '../selectors.js';

/**
 * Login Test - Designed to fail and demonstrate auto-healing
 * 
 * This test uses selectors that may break if the page structure changes.
 * When it fails, the auto-healer will capture the context and MCP Playwright
 * can be used to find the correct selectors.
 * 
 * To make this fail:
 * 1. Change the selectors in selectors.js to incorrect ones
 * 2. Or modify the test to use selectors that don't exist
 * 3. Run: npm test
 * 4. Then: npm run heal:mcp
 * 5. Ask Cursor: "Heal the failure using MCP Playwright"
 */
test.describe('Login Flow - Auto-Healing Demo', () => {
  let healer;

  test.beforeEach(async ({ page }) => {
    healer = new AutoHealer(page);
    // Update this URL to your actual login page
    // await page.goto('https://example.com/login');
    // For demo purposes, you can use a test site like:
    // await page.goto('https://the-internet.herokuapp.com/login');
  });

  test('should login successfully with auto-healing', async ({ page }) => {
    // Navigate to login page
    // Uncomment and update with your URL:
    // await page.goto('https://your-app.com/login');
    
    // These selectors are in selectors.js and may fail if the page changes
    // The auto-healer will capture failures for MCP healing
    
    // Fill username - will fail if selector is wrong
    await healer.fill(
      login.usernameInput,
      'testuser@example.com',
      'Username Input Field'
    );
    
    // Fill password - will fail if selector is wrong
    await healer.fill(
      login.passwordInput,
      'SecurePassword123!',
      'Password Input Field'
    );
    
    // Click login button - will fail if selector is wrong
    await healer.click(
      login.loginButton,
      'Login Submit Button'
    );
    
    // Wait for navigation or success message
    // await page.waitForURL('**/dashboard');
    // await expect(page.locator(login.successMessage)).toBeVisible();
  });

  test('should show error message on invalid credentials', async ({ page }) => {
    // await page.goto('https://your-app.com/login');
    
    await healer.fill(login.usernameInput, 'wrong@email.com', 'Username Input');
    await healer.fill(login.passwordInput, 'wrongpassword', 'Password Input');
    await healer.click(login.loginButton, 'Login Button');
    
    // Wait for error message - will fail if selector is wrong
    await healer.waitFor(
      login.errorMessage,
      'Error Message Display',
      { timeout: 5000 }
    );
    
    // Verify error message is visible
    // await expect(page.locator(login.errorMessage)).toBeVisible();
    // await expect(page.locator(login.errorMessage)).toContainText('Invalid');
  });

  test('should navigate to forgot password page', async ({ page }) => {
    // await page.goto('https://your-app.com/login');
    
    // Click forgot password link - will fail if selector is wrong
    await healer.click(
      login.forgotPasswordLink,
      'Forgot Password Link'
    );
    
    // Verify navigation
    // await expect(page).toHaveURL(/.*forgot-password.*/);
  });

  test('should navigate to sign up page', async ({ page }) => {
    // await page.goto('https://your-app.com/login');
    
    // Click sign up link - will fail if selector is wrong
    await healer.click(
      login.signUpLink,
      'Sign Up Link'
    );
    
    // Verify navigation
    // await expect(page).toHaveURL(/.*signup.*/);
  });
});
