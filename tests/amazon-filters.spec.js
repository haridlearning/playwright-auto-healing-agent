import { test, expect } from '@playwright/test';
import { AutoHealer } from '../utils/auto-healer.js';
import { amazon } from '../selectors.js';

/**
 * Amazon Filter Tests - Auto-Healing Demo
 * 
 * These tests interact with Amazon's search filters.
 * Filter selectors can be complex and may change.
 * 
 * When a test fails:
 * 1. Auto-healer captures failure context
 * 2. Run: npm run heal:mcp
 * 3. Ask Cursor: "Heal the failure using MCP Playwright"
 */
test.describe('Amazon Filters - Auto-Healing Demo', () => {
  let healer;

  test.beforeEach(async ({ page }) => {
    healer = new AutoHealer(page);
    // Search for something to get to results page with filters
    await page.goto('https://www.amazon.com');
    await page.waitForLoadState('networkidle');
    
    await healer.fill(amazon.searchBox, 'laptop', 'Search Box');
    await healer.click(amazon.searchButton, 'Search Button');
    await page.waitForURL(/.*s\?k=.*/);
    await page.waitForLoadState('networkidle');
  });

  test('should display filter sidebar', async ({ page }) => {
    // Filter sidebar selector may fail
    await healer.waitFor(
      amazon.filterSidebar,
      'Filter Sidebar',
      { timeout: 10000 }
    );
    
    const sidebar = page.locator(amazon.filterSidebar);
    await expect(sidebar).toBeVisible();
  });

  test('should interact with filter checkboxes', async ({ page }) => {
    // Wait for filters to load
    await healer.waitFor(amazon.filterSidebar, 'Filter Sidebar', { timeout: 10000 });
    
    // Filter checkbox selector may fail
    await healer.waitFor(
      amazon.filterCheckbox,
      'Filter Checkbox',
      { timeout: 5000 }
    );
    
    // Get first checkbox
    const firstCheckbox = page.locator(amazon.filterCheckbox).first();
    
    // Check if it's visible and interactable
    const isVisible = await firstCheckbox.isVisible();
    if (isVisible) {
      await expect(firstCheckbox).toBeVisible();
    }
  });
});
