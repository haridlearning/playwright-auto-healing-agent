import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPORT_PATH = path.join(__dirname, '..', 'healing-report.json');

/**
 * Captures failure context and saves it to healing-report.json for Cursor Agent
 * @param {import('playwright').Page} page - Playwright page object
 * @param {string} elementLabel - Human-readable label for the element (e.g., "Login Button")
 * @param {string} selector - The selector that failed
 * @param {Function} failingAction - The action that failed (async function)
 * @param {Object} options - Additional options
 * @param {boolean} options.captureFullDOM - Whether to capture full DOM or just a snippet
 * @param {number} options.snippetLength - Length of DOM snippet if not capturing full DOM
 */
export async function healOrReport(page, elementLabel, selector, failingAction, options = {}) {
  const {
    captureFullDOM = false,
    snippetLength = 2000
  } = options;

  try {
    await failingAction();
  } catch (error) {
    // Capture failure context for Cursor
    let domContent;
    
    if (captureFullDOM) {
      domContent = await page.content();
    } else {
      // Try to get a snippet around the failing element
      try {
        const element = await page.locator(selector).first();
        const boundingBox = await element.boundingBox();
        if (boundingBox) {
          // Get HTML around the element
          const html = await page.content();
          const index = html.indexOf(selector);
          const start = Math.max(0, index - snippetLength);
          const end = Math.min(html.length, index + snippetLength);
          domContent = html.substring(start, end);
        } else {
          domContent = await page.content().then(html => html.substring(0, snippetLength));
        }
      } catch {
        // Fallback to first part of DOM
        domContent = await page.content().then(html => html.substring(0, snippetLength));
      }
    }

    const failureContext = {
      label: elementLabel,
      selector: selector,
      error: error.message,
      errorStack: error.stack,
      dom: domContent,
      url: page.url(),
      timestamp: new Date().toISOString(),
      viewport: page.viewportSize(),
      mcpHealingPrompt: `Use MCP Playwright to navigate to ${page.url()}, inspect the "${elementLabel}" element (failed selector: ${selector}), and update selectors.js with the correct selector.`,
      suggestions: [
        "Check if the element selector has changed",
        "Verify the element exists in the DOM",
        "Consider using more stable selectors (data-testid, role, etc.)",
        "Check if the page structure has changed",
        "Use MCP Playwright to inspect the live page and test selectors"
      ]
    };
    
    // Save to a file Cursor's Agent is watching
    fs.writeFileSync(REPORT_PATH, JSON.stringify(failureContext, null, 2));
    
    console.error(`❌ Failure detected for "${elementLabel}"`);
    console.error(`   Selector: ${selector}`);
    console.error(`   Error: ${error.message}`);
    console.error(`   URL: ${page.url()}`);
    console.error(`   Context saved to healing-report.json for Cursor Agent.`);
    console.error(`\n💡 Healing Options:`);
    console.error(`   1. Standard: Ask Cursor: "Heal the failure reported in healing-report.json"`);
    console.error(`   2. MCP Enhanced: Ask Cursor: "${failureContext.mcpHealingPrompt}"`);
    console.error(`\n   Then run: npx playwright test --reporter=list`);
    
    throw error;
  }
}

/**
 * Wrapper for common Playwright actions with auto-healing
 */
export class AutoHealer {
  constructor(page) {
    this.page = page;
  }

  /**
   * Click with auto-healing
   */
  async click(selector, elementLabel, options = {}) {
    return healOrReport(
      this.page,
      elementLabel,
      selector,
      async () => {
        await this.page.locator(selector).click(options);
      },
      options
    );
  }

  /**
   * Fill input with auto-healing
   */
  async fill(selector, value, elementLabel, options = {}) {
    return healOrReport(
      this.page,
      elementLabel,
      selector,
      async () => {
        await this.page.locator(selector).fill(value, options);
      },
      options
    );
  }

  /**
   * Get text with auto-healing
   */
  async getText(selector, elementLabel, options = {}) {
    return healOrReport(
      this.page,
      elementLabel,
      selector,
      async () => {
        return await this.page.locator(selector).textContent(options);
      },
      options
    );
  }

  /**
   * Wait for element with auto-healing
   * Note: Uses .first() to avoid strict mode violations when selector matches multiple elements
   */
  async waitFor(selector, elementLabel, options = {}) {
    return healOrReport(
      this.page,
      elementLabel,
      selector,
      async () => {
        // Use .first() to handle cases where selector matches multiple elements
        await this.page.locator(selector).first().waitFor(options);
      },
      options
    );
  }

  /**
   * Check if element is visible with auto-healing
   */
  async isVisible(selector, elementLabel, options = {}) {
    return healOrReport(
      this.page,
      elementLabel,
      selector,
      async () => {
        return await this.page.locator(selector).isVisible(options);
      },
      options
    );
  }
}
