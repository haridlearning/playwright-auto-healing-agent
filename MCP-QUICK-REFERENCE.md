# MCP Playwright Quick Reference

Quick reference for using MCP Playwright with the auto-healing agent.

## 🚀 Quick Start

1. **Setup MCP** (one-time): See [MCP-SETUP.md](./MCP-SETUP.md)
2. **Run tests**: `npm test`
3. **When test fails**: `npm run heal:mcp`
4. **Copy the prompt** to Cursor and let it heal!

## 📋 Common MCP Healing Prompts

### Basic Healing
```
Heal the failure in healing-report.json using MCP Playwright
```

### Interactive Debugging
```
Use MCP Playwright to:
1. Navigate to the URL from healing-report.json
2. Take a snapshot of the page
3. Find the failing element
4. Update selectors.js with the correct selector
```

### Specific Element
```
Open [URL] with MCP, find the "[element label]" element, 
and update selectors.js with a stable selector
```

### Full Test Cycle
```
1. Read healing-report.json
2. Use MCP to navigate to the failing page
3. Inspect and fix the selector
4. Update selectors.js
5. Run the test again
```

## 🔧 MCP Tools Available

When MCP Playwright is configured, Cursor has access to:

- `browser_navigate` - Navigate to URLs
- `browser_snapshot` - Capture page accessibility tree
- `browser_click` - Click elements
- `browser_type` - Type into inputs
- `browser_take_screenshot` - Capture visual state
- `browser_wait_for` - Wait for conditions
- And more...

## 💡 Pro Tips

1. **Always use MCP for complex selectors** - Real-time testing is more reliable
2. **Take snapshots first** - Use `browser_snapshot` to understand page structure
3. **Test selectors live** - Use MCP to verify selectors work before updating
4. **Combine with healing-report.json** - MCP + failure context = powerful debugging

## 🎯 Workflow

```
Test Fails
    ↓
healing-report.json created (with MCP prompts)
    ↓
npm run heal:mcp
    ↓
Copy prompt to Cursor
    ↓
Cursor uses MCP to:
  - Open browser
  - Inspect page
  - Find element
  - Update selectors.js
    ↓
npm test (verify fix)
```

## 📚 More Information

- Full setup: [MCP-SETUP.md](./MCP-SETUP.md)
- Main docs: [README.md](./README.md)
- MCP Playwright: https://playwright.dev/docs/mcp
