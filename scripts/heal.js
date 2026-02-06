#!/usr/bin/env node
/**
 * MCP Healing Helper Script
 * 
 * Prints MCP healing instructions based on healing-report.json
 * Usage: npm run heal:mcp
 */

import { printMCPInstructions } from '../utils/mcp-healer.js';

try {
  printMCPInstructions();
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
