/**
 * Centralized selectors for Playwright tests
 * 
 * This file contains all selectors used in tests. When a selector fails,
 * Cursor Agent will update it here based on the healing-report.json analysis.
 * 
 * Best Practices:
 * - Use data-testid attributes when possible (most stable)
 * - Prefer semantic selectors (role, text) over CSS classes
 * - Add comments explaining the selector choice
 * - Group selectors by page/feature
 */

// Amazon Common Selectors
export const amazon = {
  // Search
  searchBox: '#twotabsearchtextbox', // Fixed using MCP Playwright inspection
  searchButton: '#nav-search-submit-button',
  searchResults: '[data-component-type="s-search-result"]', // Note: This matches multiple elements - use .first() in tests
  firstSearchResult: '[data-component-type="s-search-result"]:first-of-type', // First search result
  
  // Navigation
  logo: '#nav-logo-sprites',
  cartIcon: '#nav-cart-count',
  accountMenu: '#nav-link-accountList',
  
  // Product Cards
  productTitle: 'h2 a.a-link-normal', // Old selector - may not work on all pages
  productTitleLink: '[data-component-type="s-search-result"] a h2', // Link containing heading
  productTitleInResult: '[data-component-type="s-search-result"] a[href*="/dp/"]', // Product links in search results (more reliable)
  productPrice: '.a-price-whole', // Note: This matches multiple elements - use .first() in tests
  productPriceFirst: '.a-price-whole:first-of-type', // More specific selector
  productPriceInResult: '[data-component-type="s-search-result"] .a-price-whole', // Scoped to search results
  addToCartButton: '#add-to-cart-button',
  
  // Cart
  cartCount: '#nav-cart-count',
  proceedToCheckout: '[name="proceedToRetailCheckout"]',
  
  // Filters
  filterSidebar: '#s-refinements',
  filterCheckbox: 'input[type="checkbox"]',
  
  // Product Page
  productTitleOnPage: '#productTitle',
  buyNowButton: '#buy-now-button',
  quantityDropdown: '#quantity',
  
  // Account
  signInButton: '#nav-link-accountList',
  emailInput: '#ap_email',
  passwordInput: '#ap_password',
  signInSubmit: '#signInSubmit',
};

// Common/Shared Selectors
export const common = {
  // Navigation
  logo: '[data-testid="logo"]',
  mainNav: 'nav[role="navigation"]',
  
  // Buttons
  primaryButton: 'button[type="submit"]',
  secondaryButton: 'button.secondary',
  
  // Forms
  form: 'form',
  input: 'input',
  textarea: 'textarea',
};

// Login Page Selectors (for other sites)
export const login = {
  // Form elements
  usernameInput: '#username',
  passwordInput: '#password',
  loginButton: 'button[type="submit"]',
  rememberMeCheckbox: '#remember-me',
  
  // Links
  forgotPasswordLink: 'a[href*="forgot-password"]',
  signUpLink: 'a[href*="signup"]',
  
  // Messages
  errorMessage: '.error-message',
  successMessage: '.success-message',
};

// Dashboard Selectors (for other sites)
export const dashboard = {
  welcomeMessage: '[data-testid="welcome-message"]',
  userMenu: '[data-testid="user-menu"]',
  logoutButton: '[data-testid="logout-button"]',
  sidebar: '[data-testid="sidebar"]',
};

// E-commerce selectors (for other sites)
export const shop = {
  productCard: '[data-testid="product-card"]',
  addToCartButton: 'button:has-text("Add to Cart")',
  cartIcon: '[data-testid="cart-icon"]',
  checkoutButton: '[data-testid="checkout-button"]',
};

/**
 * Helper function to get selector by path
 * Usage: getSelector('amazon.searchBox') returns amazon.searchBox
 */
export function getSelector(path) {
  const parts = path.split('.');
  let current = { amazon, common, login, dashboard, shop };
  
  for (const part of parts) {
    if (current[part] === undefined) {
      throw new Error(`Selector path "${path}" not found`);
    }
    current = current[part];
  }
  
  return current;
}
