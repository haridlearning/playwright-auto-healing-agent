# MCP Playwright Integration Setup

This guide will help you integrate the Playwright MCP server with Cursor for enhanced auto-healing capabilities.

## 🎯 What is MCP Playwright?

MCP (Model Context Protocol) Playwright allows Cursor's AI to directly control browsers, inspect live pages, and interact with your application in real-time. This makes the healing process much more powerful because the AI can:

- Open browsers and navigate to your application
- Inspect live DOM structure
- Test selectors in real-time
- Take screenshots and analyze visual state
- Debug issues interactively

## 📋 Setup Instructions

### Option 1: Using Cursor Settings UI (Recommended)

1. **Open Cursor Settings**
   - Press `Cmd + ,` (Mac) or `Ctrl + ,` (Windows/Linux)
   - Or go to `File > Preferences > Settings`

2. **Navigate to MCP Settings**
   - Go to **Features** → **MCP** (or search for "MCP" in settings)

3. **Add Playwright MCP Server**
   - Click **"Add Server"** or **"+"** button
   - Configure as follows:
     - **Name**: `playwright`
     - **Type**: `stdio`
     - **Command**: `npx`
     - **Arguments**: `-y`, `@playwright/mcp@latest`
     - **Environment Variables**: (leave empty or add custom if needed)

4. **Save and Restart**
   - Save the configuration
   - Restart Cursor to apply changes

### Option 2: Manual Configuration File

If you prefer to configure manually, you can edit Cursor's MCP configuration file directly:

**Location:**
- **Mac**: `~/Library/Application Support/Cursor/User/globalStorage/mcp.json`
- **Windows**: `%APPDATA%\Cursor\User\globalStorage\mcp.json`
- **Linux**: `~/.config/Cursor/User/globalStorage/mcp.json`

**Configuration:**
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": [
        "-y",
        "@playwright/mcp@latest"
      ]
    }
  }
}
```

### Option 3: Using the Setup Script

Run the setup script (if available):
```bash
npm run setup:mcp
```

## ✅ Verification

After setup, verify MCP is working:

1. **Check MCP Status**
   - Open Cursor's Command Palette (`Cmd + Shift + P`)
   - Search for "MCP" to see available MCP commands

2. **Test MCP Integration**
   - In Cursor Chat or Composer, try:
     ```
     "Use Playwright MCP to open a browser and navigate to https://example.com"
     ```
   - Cursor should be able to control the browser directly

## 🚀 Using MCP with Auto-Healing

Once MCP is configured, the auto-healing workflow becomes more powerful:

### Enhanced Healing Workflow

1. **Test Fails** → `healing-report.json` is created
2. **Ask Cursor**: "Heal the failure in healing-report.json using MCP Playwright"
3. **Cursor with MCP**:
   - Reads the failure report
   - Opens browser to the failing URL
   - Inspects the live DOM
   - Tests potential selectors in real-time
   - Updates `selectors.js` with the correct selector
   - Optionally re-runs the test

### Example Prompts

**Basic Healing:**
```
Heal the failure reported in healing-report.json using MCP Playwright
```

**Interactive Debugging:**
```
Use MCP Playwright to open the URL from healing-report.json, 
inspect the failing element, and update the selector in selectors.js
```

**Full Test Cycle:**
```
1. Read healing-report.json
2. Use MCP Playwright to navigate to the failing page
3. Find the correct selector for the failing element
4. Update selectors.js
5. Run the test again to verify
```

## 🔧 Troubleshooting

### MCP Server Not Found

**Issue**: Cursor can't find the Playwright MCP server

**Solution**:
- Ensure `npx` is available in your PATH
- Try running `npx @playwright/mcp@latest` manually to verify it works
- Check Cursor's MCP logs (usually in Cursor's output panel)

### MCP Commands Not Available

**Issue**: MCP tools don't appear in Cursor

**Solution**:
- Restart Cursor completely
- Check MCP configuration is correct
- Verify you have an active Cursor subscription (required for MCP)

### Browser Control Issues

**Issue**: MCP can't control browsers

**Solution**:
- Ensure Playwright browsers are installed: `npx playwright install`
- Check browser permissions in your OS
- Try running with `--headed` mode first to see what's happening

## 📚 Additional Resources

- [Playwright MCP Documentation](https://playwright.dev/docs/mcp)
- [Model Context Protocol](https://modelcontextprotocol.io)
- [Cursor MCP Guide](https://cursor.sh/docs/mcp)

## 🎉 Next Steps

After setting up MCP:

1. Run your tests: `npm test`
2. When a test fails, use the enhanced healing prompts
3. Watch Cursor use MCP to interactively debug and fix issues!

---

**Note**: MCP Playwright requires an active Cursor subscription. The free tier may have limited MCP capabilities.
