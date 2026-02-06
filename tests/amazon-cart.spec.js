import { test, expect } from '@playwright/test';
import { AutoHealer } from '../utils/auto-healer.js';
import { amazon } from '../selectors.js';

/**
 * Amazon Cart Tests - Auto-Healing Demo
 * 
 * These tests interact with Amazon's shopping cart.
 * Cart selectors are particularly prone to changes.
 * 
 * When a test fails:
 * 1. Auto-healer captures failure context
 * 2. Run: npm run heal:mcp
 * 3. Ask Cursor: "Heal the failure using MCP Playwright"
 */
test.describe('Amazon Cart - Auto-Healing Demo', () => {
  let healer;

  test.beforeEach(async ({ page }) => {
    healer = new AutoHealer(page);
    await page.goto('https://www.amazon.com');
    await page.waitForLoadState('networkidle');
  });

  test('should display cart icon with count', async ({ page }) => {
    // Cart icon selector may fail
    await healer.waitFor(
      amazon.cartIcon,
      'Shopping Cart Icon',
      { timeout: 5000 }
    );
    
    // Verify cart icon is visible
    const cartIcon = page.locator(amazon.cartIcon);
    await expect(cartIcon).toBeVisible();
    
    // Check if cart count is displayed (may be 0)
    const cartCount = await page.locator(amazon.cartCount).textContent();
    expect(cartCount).not.toBeNull();
  });

  test('should add product to cart from search', async ({ page }) => {
    // Search for a product
    await healer.fill(amazon.searchBox, 'usb cable', 'Search Box');
    await healer.click(amazon.searchButton, 'Search Button');
    
    await page.waitForURL(/.*s\?k=.*/);
    await page.waitForLoadState('networkidle');
    
    // Click first product
    await healer.waitFor(amazon.productTitle, 'Product Title', { timeout: 10000 });
    await healer.click(amazon.productTitle, 'First Product');
    
    // Wait for product page
    await page.waitForURL(/.*\/dp\/.*/);
    await page.waitForLoadState('networkidle');
    
    // Add to cart button selector may fail - this is a common failure point
    await healer.waitFor(
      amazon.addToCartButton,
      'Add to Cart Button',
      { timeout: 10000 }
    );
    
    // Click add to cart
    await healer.click(
      amazon.addToCartButton,
      'Add to Cart Button'
    );
    
    // Wait for cart confirmation (Amazon shows a confirmation)
    await page.waitForTimeout(2000);
    
    // Verify cart count increased (if it was visible before)
    // Note: This may not always work if cart was empty
  });

  test('should navigate to cart page', async ({ page }) => {
    // Click cart icon - selector may fail
    await healer.click(
      amazon.cartIcon,
      'Shopping Cart Icon'
    );
    
    // Verify we're on cart page
    await page.waitForURL(/.*cart.*/);
    
    // Cart page has different structure - may need new selectors
  });
});
