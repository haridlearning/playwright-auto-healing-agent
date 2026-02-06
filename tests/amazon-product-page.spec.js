import { test, expect } from '@playwright/test';
import { AutoHealer } from '../utils/auto-healer.js';
import { amazon } from '../selectors.js';

/**
 * Amazon Product Page Tests - Auto-Healing Demo
 * 
 * These tests interact with individual product pages.
 * Product page selectors are complex and may change.
 * 
 * When a test fails:
 * 1. Auto-healer captures failure context
 * 2. Run: npm run heal:mcp
 * 3. Ask Cursor: "Heal the failure using MCP Playwright"
 */
test.describe('Amazon Product Page - Auto-Healing Demo', () => {
  let healer;

  test.beforeEach(async ({ page }) => {
    healer = new AutoHealer(page);
    // Navigate directly to a product page for testing
    // Using a common product that's likely to exist
    await page.goto('https://www.amazon.com/dp/B08N5WRWNW'); // Example product
    await page.waitForLoadState('networkidle');
  });

  test('should display product title', async ({ page }) => {
    // Product title selector may fail
    await healer.waitFor(
      amazon.productTitleOnPage,
      'Product Title on Product Page',
      { timeout: 10000 }
    );
    
    const title = page.locator(amazon.productTitleOnPage);
    await expect(title).toBeVisible();
    
    const titleText = await title.textContent();
    expect(titleText?.trim().length).toBeGreaterThan(0);
  });

  test('should display add to cart button', async ({ page }) => {
    // Add to cart button selector may fail
    await healer.waitFor(
      amazon.addToCartButton,
      'Add to Cart Button',
      { timeout: 10000 }
    );
    
    const addToCartBtn = page.locator(amazon.addToCartButton);
    await expect(addToCartBtn).toBeVisible();
  });

  test('should display buy now button', async ({ page }) => {
    // Buy now button selector may fail
    await healer.waitFor(
      amazon.buyNowButton,
      'Buy Now Button',
      { timeout: 10000 }
    );
    
    const buyNowBtn = page.locator(amazon.buyNowButton);
    await expect(buyNowBtn).toBeVisible();
  });

  test('should allow quantity selection', async ({ page }) => {
    // Quantity dropdown selector may fail
    await healer.waitFor(
      amazon.quantityDropdown,
      'Quantity Dropdown',
      { timeout: 10000 }
    );
    
    const quantityDropdown = page.locator(amazon.quantityDropdown);
    await expect(quantityDropdown).toBeVisible();
    
    // Verify it's a select element
    const tagName = await quantityDropdown.evaluate(el => el.tagName);
    expect(tagName.toLowerCase()).toBe('select');
  });
});
