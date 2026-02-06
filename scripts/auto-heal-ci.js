#!/usr/bin/env node
/**
 * CI/CD Auto-Healing Script
 * 
 * This script runs in CI/CD to automatically heal test failures
 * using an AI API (OpenAI, Anthropic, etc.)
 * 
 * Usage:
 *   OPENAI_API_KEY=sk-... node scripts/auto-heal-ci.js
 *   # Or
 *   ANTHROPIC_API_KEY=sk-... node scripts/auto-heal-ci.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPORT_PATH = path.join(__dirname, '..', 'healing-report.json');
const SELECTORS_PATH = path.join(__dirname, '..', 'selectors.js');

/**
 * Main healing function
 */
async function healWithAI() {
  console.log('🔍 Checking for test failures...\n');

  if (!fs.existsSync(REPORT_PATH)) {
    console.log('✅ No healing-report.json found. No healing needed.');
    return { healed: false, reason: 'No failure report' };
  }

  const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf-8'));
  console.log(`📋 Found failure report for: "${report.label}"`);
  console.log(`   Selector: ${report.selector}`);
  console.log(`   URL: ${report.url}\n`);

  if (!fs.existsSync(SELECTORS_PATH)) {
    console.error('❌ selectors.js not found!');
    return { healed: false, reason: 'selectors.js missing' };
  }

  const selectors = fs.readFileSync(SELECTORS_PATH, 'utf-8');

  // Check for AI API key
  const openaiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  if (!openaiKey && !anthropicKey) {
    console.error('❌ No AI API key found!');
    console.error('   Set OPENAI_API_KEY or ANTHROPIC_API_KEY environment variable');
    return { healed: false, reason: 'No API key' };
  }

  console.log('🤖 Calling AI API to analyze and fix...\n');

  try {
    const fixedSelectors = openaiKey 
      ? await healWithOpenAI(report, selectors, openaiKey)
      : await healWithAnthropic(report, selectors, anthropicKey);

    // Backup original
    const backupPath = SELECTORS_PATH + '.backup';
    fs.writeFileSync(backupPath, selectors);
    console.log(`💾 Backup saved to: ${backupPath}`);

    // Write fixed selectors
    fs.writeFileSync(SELECTORS_PATH, fixedSelectors);
    console.log('✅ Selectors updated by AI\n');

    return { healed: true, selector: report.selector };
  } catch (error) {
    console.error('❌ Error during healing:', error.message);
    return { healed: false, reason: error.message };
  }
}

/**
 * Heal using OpenAI API
 */
async function healWithOpenAI(report, selectors, apiKey) {
  const prompt = buildHealingPrompt(report, selectors);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a test automation expert specializing in Playwright selectors. Return ONLY the complete updated selectors.js file content, wrapped in ```javascript code blocks. Do not include any explanations outside the code block.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 4000,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  // Extract code from markdown code blocks
  const codeMatch = content.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
  return codeMatch ? codeMatch[1] : content;
}

/**
 * Heal using Anthropic API
 */
async function healWithAnthropic(report, selectors, apiKey) {
  const prompt = buildHealingPrompt(report, selectors);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022',
      max_tokens: 4000,
      system: 'You are a test automation expert specializing in Playwright selectors. Return ONLY the complete updated selectors.js file content, wrapped in ```javascript code blocks. Do not include any explanations outside the code block.',
      messages: [
        { role: 'user', content: prompt }
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Anthropic API error: ${error.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.content[0].text;

  // Extract code from markdown code blocks
  const codeMatch = content.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
  return codeMatch ? codeMatch[1] : content;
}

/**
 * Build the healing prompt
 */
function buildHealingPrompt(report, selectors) {
  return `A Playwright test failed with the following context:

**FAILED ELEMENT:** ${report.label}
**FAILED SELECTOR:** ${report.selector}
**ERROR:** ${report.error}
**URL:** ${report.url}
**TIMESTAMP:** ${report.timestamp}

**Current selectors.js content:**
\`\`\`javascript
${selectors}
\`\`\`

**DOM Snippet (first 2000 chars):**
\`\`\`html
${report.dom.substring(0, 2000)}
\`\`\`

**Task:** 
Update the selector in selectors.js to fix the failing test. The selector "${report.selector}" failed for element "${report.label}". Find a more stable selector based on the DOM structure provided.

**Requirements:**
1. Update only the specific selector that failed
2. Use the most stable selector possible (prefer data-testid, id, or stable attributes)
3. Keep all other selectors unchanged
4. Return the complete selectors.js file with the fix applied
5. Add a comment explaining why the new selector was chosen

Return ONLY the complete updated selectors.js file content.`;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  healWithAI()
    .then(result => {
      if (result.healed) {
        console.log('\n✨ Healing complete! Review the changes in selectors.js');
        process.exit(0);
      } else {
        console.log(`\n⚠️  Healing skipped: ${result.reason}`);
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('\n❌ Fatal error:', error);
      process.exit(1);
    });
}

export { healWithAI };
