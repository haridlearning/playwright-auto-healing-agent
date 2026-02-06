import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPORT_PATH = path.join(__dirname, '..', 'healing-report.json');

/**
 * MCP-Enhanced Healing Utilities
 * 
 * These utilities help generate MCP-friendly commands and prompts
 * for Cursor's AI to use when healing test failures with MCP Playwright.
 */

/**
 * Reads the healing report and generates MCP healing instructions
 * @returns {Object} Healing instructions with MCP commands
 */
export function getMCPHealingInstructions() {
  if (!fs.existsSync(REPORT_PATH)) {
    throw new Error('healing-report.json not found. Run a test first to generate a failure report.');
  }

  const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf-8'));
  
  return {
    report,
    mcpPrompt: report.mcpHealingPrompt || generateMCPPrompt(report),
    steps: generateMCPSteps(report),
    commands: generateMCPCommands(report)
  };
}

/**
 * Generates a detailed MCP healing prompt
 */
function generateMCPPrompt(report) {
  return `Use MCP Playwright to:
1. Navigate to ${report.url}
2. Take a snapshot of the page
3. Find the "${report.label}" element (failed selector: ${report.selector})
4. Test alternative selectors using MCP browser tools
5. Update selectors.js with the correct, stable selector
6. Verify the fix works`;
}

/**
 * Generates step-by-step MCP instructions
 */
function generateMCPSteps(report) {
  return [
    {
      step: 1,
      action: 'Navigate',
      description: `Open browser and navigate to ${report.url}`,
      mcpCommand: `browser_navigate with URL: ${report.url}`
    },
    {
      step: 2,
      action: 'Snapshot',
      description: 'Capture current page state',
      mcpCommand: 'browser_snapshot to get accessibility tree'
    },
    {
      step: 3,
      action: 'Inspect',
      description: `Find the "${report.label}" element in the DOM`,
      mcpCommand: `Search for element matching label: "${report.label}"`
    },
    {
      step: 4,
      action: 'Test Selectors',
      description: 'Test alternative selectors using MCP browser tools',
      mcpCommand: 'Try different selectors: data-testid, role, text, etc.'
    },
    {
      step: 5,
      action: 'Update',
      description: 'Update selectors.js with the working selector',
      mcpCommand: 'Edit selectors.js file with the verified selector'
    },
    {
      step: 6,
      action: 'Verify',
      description: 'Run the test again to verify the fix',
      mcpCommand: 'Run: npx playwright test'
    }
  ];
}

/**
 * Generates MCP command templates
 */
function generateMCPCommands(report) {
  return {
    navigate: {
      description: 'Navigate to the failing page',
      template: `Use MCP browser_navigate to go to: ${report.url}`
    },
    snapshot: {
      description: 'Capture page state',
      template: 'Use MCP browser_snapshot to get the current page structure'
    },
    findElement: {
      description: 'Find the failing element',
      template: `Use MCP to find element: "${report.label}" (failed selector: ${report.selector})`
    },
    testSelector: {
      description: 'Test a new selector',
      template: 'Use MCP browser_click or browser_snapshot to test if selector works'
    },
    updateSelectors: {
      description: 'Update selectors.js',
      template: `Update selectors.js with the correct selector for "${report.label}"`
    }
  };
}

/**
 * Generates a comprehensive healing prompt for Cursor
 */
export function generateHealingPrompt(useMCP = true) {
  const instructions = getMCPHealingInstructions();
  
  if (useMCP) {
    return `Heal the test failure using MCP Playwright:

${instructions.mcpPrompt}

Steps:
${instructions.steps.map(s => `${s.step}. ${s.action}: ${s.description}`).join('\n')}

The failure details are in healing-report.json. Use MCP Playwright tools to interactively debug and fix the selector.`;
  } else {
    return `Heal the test failure reported in healing-report.json:
1. Read the failure context from healing-report.json
2. Analyze the DOM snippet to find the correct element
3. Update the selector in selectors.js
4. Run 'npx playwright test' to verify the fix`;
  }
}

/**
 * Prints MCP healing instructions to console
 */
export function printMCPInstructions() {
  try {
    const instructions = getMCPHealingInstructions();
    
    console.log('\n🔧 MCP Healing Instructions:\n');
    console.log('📋 Quick Prompt:');
    console.log(`   "${instructions.mcpPrompt}"\n`);
    
    console.log('📝 Detailed Steps:');
    instructions.steps.forEach(step => {
      console.log(`   ${step.step}. ${step.action}: ${step.description}`);
    });
    
    console.log('\n💡 Copy this prompt to Cursor:');
    console.log(`   "${generateHealingPrompt(true)}"\n`);
  } catch (error) {
    console.error('❌ Error generating MCP instructions:', error.message);
    console.error('   Make sure healing-report.json exists (run a failing test first)');
  }
}
