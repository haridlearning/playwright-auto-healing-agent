# Playwright Auto-Healing Agent with Cursor AI

This project demonstrates how to use Cursor's built-in AI capabilities to automatically heal failing Playwright tests. No external API keys or local LLMs required - just Cursor's subscription!

## 🎯 How It Works

1. **Test Execution**: Run your Playwright tests normally
2. **Failure Detection**: When a selector fails, the auto-healer captures:
   - The failing selector
   - Error message and stack trace
   - DOM snapshot (full page or snippet)
   - Page URL and viewport info
3. **AI Healing**: Cursor Agent reads `healing-report.json` and automatically fixes the selector
4. **Verification**: Re-run tests to confirm the fix

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
npx playwright install
```

### 2. Run Tests

```bash
npm test
```

### 3. When a Test Fails

The auto-healer will automatically create `healing-report.json` with failure context.

### 4. Heal the Failure

**Option A: Standard Healing (without MCP)**
- Press `Cmd + I` (Composer) or use Agent Mode in Chat
- Type: **"Heal the failure reported in healing-report.json"**

**Option B: MCP-Enhanced Healing (recommended)**
- First, ensure MCP Playwright is set up (see [MCP-SETUP.md](./MCP-SETUP.md))
- Run: `npm run heal:mcp` to get a ready-to-use prompt
- Or ask Cursor: **"Heal the failure in healing-report.json using MCP Playwright"**

Cursor will:
- Read the failure context
- (With MCP) Open browser and inspect the live page
- Analyze the DOM structure
- Update the selector in `selectors.js`
- Suggest running the test again

### 5. Verify the Fix

```bash
npm test
```

## 📁 Project Structure

```
.
├── .cursorrules              # Instructions for Cursor AI on how to heal failures
├── utils/
│   ├── auto-healer.js        # Auto-healing utility functions
│   └── mcp-healer.js         # MCP-enhanced healing utilities
├── scripts/
│   └── heal.js               # MCP healing helper script
├── selectors.js              # Centralized selectors (updated by Cursor)
├── tests/
│   ├── example.spec.js       # Example tests using auto-healing
│   └── mcp-example.spec.js   # MCP-enhanced healing examples
├── healing-report.json       # Generated failure report (gitignored)
├── mcp-config.json           # MCP configuration reference
├── MCP-SETUP.md              # MCP Playwright setup guide
├── MCP-QUICK-REFERENCE.md    # Quick reference for MCP prompts
├── playwright.config.js      # Playwright configuration
└── package.json
```

## 💡 Usage Examples

### Using AutoHealer Class

```javascript
import { AutoHealer } from '../utils/auto-healer.js';
import { login } from '../selectors.js';

test('Login test', async ({ page }) => {
  const healer = new AutoHealer(page);
  
  await healer.fill(login.usernameInput, 'user', 'Username Input');
  await healer.click(login.loginButton, 'Login Button');
});
```

### Using healOrReport Directly

```javascript
import { healOrReport } from '../utils/auto-healer.js';

test('Custom action', async ({ page }) => {
  await healOrReport(
    page,
    'Submit Form',
    'form',
    async () => {
      await page.locator('input[name="email"]').fill('test@example.com');
      await page.locator('button[type="submit"]').click();
    }
  );
});
```

## 🔧 Configuration

### .cursorrules

This file tells Cursor exactly how to behave when healing failures. It includes:
- Instructions for reading failure reports
- Best practices for selector updates
- Workflow guidelines

### selectors.js

Centralized location for all selectors. When Cursor heals a failure, it updates selectors here. Benefits:
- Single source of truth
- Easy to maintain
- Clear organization by page/feature

### Auto-Healer Options

```javascript
await healOrReport(
  page,
  'Element Label',
  'selector',
  async () => { /* action */ },
  {
    captureFullDOM: false,  // true to capture full DOM
    snippetLength: 2000     // DOM snippet length
  }
);
```

## 🎨 Selector Best Practices

The auto-healer and Cursor follow these best practices:

1. **Prefer `data-testid` attributes** (most stable)
2. **Use semantic selectors** (role, text) over CSS classes
3. **Avoid dynamic selectors** (class names with hashes, auto-generated IDs)
4. **Use Playwright's recommended locators**:
   - `page.getByRole()`
   - `page.getByText()`
   - `page.getByTestId()`
   - `page.getByLabel()`

## 🔄 Workflow

```
┌─────────────┐
│ Run Tests   │
└──────┬──────┘
       │
       ▼
┌─────────────┐      ┌──────────────┐
│ Test Fails  │─────▶│ Auto-Healer  │
└─────────────┘      │ Captures     │
                     │ Context      │
                     └──────┬───────┘
                            │
                            ▼
                     ┌──────────────┐
                     │ healing-     │
                     │ report.json  │
                     └──────┬───────┘
                            │
                            ▼
                     ┌──────────────┐
                     │ Cursor Agent │
                     │ Reads & Heals│
                     └──────┬───────┘
                            │
                            ▼
                     ┌──────────────┐
                     │ Updates      │
                     │ selectors.js │
                     └──────┬───────┘
                            │
                            ▼
                     ┌──────────────┐
                     │ Re-run Tests │
                     └──────────────┘
```

## 🛠️ MCP Playwright Integration (Enhanced Healing)

MCP (Model Context Protocol) Playwright enables Cursor to directly control browsers, making healing much more powerful. With MCP, Cursor can:

- Open browsers and navigate to your application
- Inspect live DOM structure in real-time
- Test selectors interactively
- Take screenshots and analyze visual state
- Debug issues with live browser interaction

### Setup MCP Playwright

**Quick Setup:**
1. Go to **Cursor Settings > Features > MCP**
2. Add a new server:
   - **Name**: `playwright`
   - **Type**: `stdio`
   - **Command**: `npx`
   - **Arguments**: `-y`, `@playwright/mcp@latest`
3. Restart Cursor

**Detailed instructions:** See [MCP-SETUP.md](./MCP-SETUP.md) for complete setup guide.

### Using MCP for Healing

Once MCP is configured, you have two healing options:

**Standard Healing (without MCP):**
```
"Heal the failure reported in healing-report.json"
```

**MCP-Enhanced Healing (recommended):**
```
"Heal the failure in healing-report.json using MCP Playwright"
```

Or use the helper command:
```bash
npm run heal:mcp
```

This will print a ready-to-use prompt with MCP instructions.

### MCP Healing Workflow

1. **Test Fails** → `healing-report.json` is created with MCP-ready prompts
2. **Ask Cursor with MCP**: "Heal the failure using MCP Playwright"
3. **Cursor with MCP**:
   - Opens browser to the failing URL
   - Takes snapshot of the live page
   - Inspects the actual DOM structure
   - Tests potential selectors in real-time
   - Updates `selectors.js` with verified working selector
   - Optionally re-runs the test

### MCP Helper Utilities

The project includes `utils/mcp-healer.js` with utilities for MCP-enhanced healing:

```javascript
import { getMCPHealingInstructions, generateHealingPrompt } from './utils/mcp-healer.js';

// Get MCP healing instructions
const instructions = getMCPHealingInstructions();
console.log(instructions.mcpPrompt);

// Generate ready-to-use prompt
const prompt = generateHealingPrompt(true); // true = use MCP
```

### Example MCP Prompts

**Basic:**
```
Use MCP Playwright to heal the failure in healing-report.json
```

**Detailed:**
```
1. Read healing-report.json
2. Use MCP browser_navigate to go to the failing URL
3. Use MCP browser_snapshot to inspect the page
4. Find the failing element and test alternative selectors
5. Update selectors.js with the correct selector
6. Run the test again to verify
```

**Interactive:**
```
Open the browser with MCP, navigate to [URL from healing-report.json],
inspect the [element label] element, and update selectors.js
```

## 📝 Notes

- `healing-report.json` is gitignored (contains failure context)
- The auto-healer throws the original error after capturing context
- You can customize the DOM capture (full vs snippet) based on your needs
- All selectors should be in `selectors.js` for easy healing

## 🤝 Contributing

When adding new tests:
1. Use selectors from `selectors.js`
2. Use `AutoHealer` class or `healOrReport` for critical actions
3. Add new selectors to `selectors.js` with comments
4. Follow selector best practices

## 🚀 CI/CD Integration

For CI/CD workflows, see [CI-CD-WORKFLOW.md](./CI-CD-WORKFLOW.md) for:
- GitHub Actions setup
- Automated healing with AI APIs
- Failure collection and scheduled healing
- Best practices and examples

### Quick CI/CD Setup

1. **Add secrets to your CI/CD platform:**
   ```bash
   OPENAI_API_KEY=sk-...  # Or ANTHROPIC_API_KEY
   ```

2. **Use the provided GitHub Actions workflow:**
   ```bash
   # Copy .github/workflows/playwright-auto-heal.yml
   # It will automatically detect failures and create PRs with fixes
   ```

3. **Or use the CI healing script:**
   ```bash
   npm run heal:ci
   ```

## 📚 Resources

- [Playwright Documentation](https://playwright.dev)
- [Cursor Documentation](https://cursor.sh/docs)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io)
- [CI/CD Workflow Guide](./CI-CD-WORKFLOW.md)

---

**Happy Testing! 🎉**
