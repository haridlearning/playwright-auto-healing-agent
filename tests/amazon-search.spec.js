import { test, expect } from '@playwright/test';
import { AutoHealer } from '../utils/auto-healer.js';
import { amazon } from '../selectors.js';

/**
 * Amazon Search Tests - Auto-Healing Demo
 * 
 * These tests interact with Amazon's search functionality.
 * Selectors may fail if Amazon updates their page structure.
 * 
 * When a test fails:
 * 1. The auto-healer captures the failure context
 * 2. Run: npm run heal:mcp
 * 3. Ask Cursor: "Heal the failure using MCP Playwright"
 * 4. Cursor will use MCP to inspect Amazon live and fix the selector
 * 
 * To make tests fail (for demo):
 * - Change selectors in selectors.js to incorrect values
 * - Amazon updates their page structure
 */
test.describe('Amazon Search - Auto-Healing Demo', () => {
  let healer;

  test.beforeEach(async ({ page }) => {
    healer = new AutoHealer(page);
    // Navigate to Amazon
    await page.goto('https://www.amazon.com');
    
    // Wait for page to load - use 'domcontentloaded' instead of 'networkidle'
    // Amazon's page never fully becomes networkidle due to continuous requests
    await page.waitForLoadState('domcontentloaded');
    
    // Wait for search box to be visible as a better indicator of page readiness
    await page.waitForSelector(amazon.searchBox, { timeout: 10000 }).catch(() => {
      // If search box not found, page might have different structure
    });
  });

  test('should search for a product', async ({ page }) => {
    // Search box selector may fail if Amazon changes their structure
    await healer.fill(
      amazon.searchBox,
      'laptop',
      'Amazon Search Box'
    );
    
    // Search button selector may fail
    await healer.click(
      amazon.searchButton,
      'Amazon Search Button'
    );
    
    // Wait for search results page to load
    await page.waitForURL(/.*s\?k=.*/);
    await page.waitForLoadState('domcontentloaded');
    
    // Verify search results are displayed - wait for at least one result
    // Using the search results selector with .first() to avoid strict mode violation
    await healer.waitFor(
      amazon.searchResults,
      'Search Results',
      { timeout: 15000 }
    );
    
    // Verify we have results
    const results = await page.locator(amazon.searchResults).count();
    expect(results).toBeGreaterThan(0);
  });

  test('should display product titles in search results', async ({ page }) => {
    // Perform search
    await healer.fill(amazon.searchBox, 'wireless mouse', 'Search Box');
    await healer.click(amazon.searchButton, 'Search Button');
    
    await page.waitForURL(/.*s\?k=.*/);
    await page.waitForLoadState('domcontentloaded');
    
    // Wait for search results first
    await healer.waitFor(
      amazon.searchResults,
      'Search Results Container',
      { timeout: 15000 }
    );
    
    // Use the more reliable product title selector scoped to search results
    const firstProductTitle = page.locator(amazon.productTitleInResult).first();
    await expect(firstProductTitle).toBeVisible({ timeout: 10000 });
    
    // Verify the link has an href (product detail page link)
    const href = await firstProductTitle.getAttribute('href');
    expect(href).toBeTruthy();
    expect(href).toContain('/dp/'); // Amazon product detail pages have /dp/ in URL
  });

  test('should show product prices in search results', async ({ page }) => {
    await healer.fill(amazon.searchBox, 'headphones', 'Search Box');
    await healer.click(amazon.searchButton, 'Search Button');
    
    await page.waitForURL(/.*s\?k=.*/);
    await page.waitForLoadState('domcontentloaded');
    
    // Wait for search results first
    await healer.waitFor(
      amazon.searchResults,
      'Search Results Container',
      { timeout: 15000 }
    );
    
    // Product price selector may fail - prices are often in different structures
    // The healer.waitFor now uses .first() internally to avoid strict mode violations
    await healer.waitFor(
      amazon.productPriceInResult,
      'Product Price Display',
      { timeout: 10000 }
    );
    
    // Verify prices are displayed - use first() to get a single element
    const firstPrice = page.locator(amazon.productPriceInResult).first();
    await expect(firstPrice).toBeVisible({ timeout: 5000 });
    
    // Count all prices to verify multiple prices exist
    const prices = await page.locator(amazon.productPrice).count();
    expect(prices).toBeGreaterThan(0);
  });

  test('should navigate to product page from search results', async ({ page }) => {
    await healer.fill(amazon.searchBox, 'keyboard', 'Search Box');
    await healer.click(amazon.searchButton, 'Search Button');
    
    await page.waitForURL(/.*s\?k=.*/);
    
    // Wait for results
    await page.waitForLoadState('domcontentloaded');
    await healer.waitFor(amazon.searchResults, 'Search Results', { timeout: 15000 });
    
    // Click first product - use the more reliable selector scoped to search results
    const firstProductLink = page.locator(amazon.productTitleInResult).first();
    await expect(firstProductLink).toBeVisible({ timeout: 10000 });
    await firstProductLink.click();
    
    // Verify we're on a product page
    await page.waitForURL(/.*\/dp\/.*/, { timeout: 15000 });
    await page.waitForLoadState('domcontentloaded');
    
    // Verify product title on page - selector may fail
    await healer.waitFor(
      amazon.productTitleOnPage,
      'Product Title on Product Page',
      { timeout: 10000 }
    );
  });
});
