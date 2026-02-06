# Auto-Healing in CI/CD Workflow

This document explains how to integrate the auto-healing agent into your CI/CD pipeline.

## 🎯 Overview

In CI/CD, the auto-healing workflow needs to be adapted because:
- **No interactive MCP**: CI/CD runs in headless environments
- **Automated healing**: Requires API-based AI services or scheduled jobs
- **Approval gates**: Healing changes should be reviewed before merging

## 📋 Workflow Options

### Option 1: Automated Healing with AI API (Recommended)

**Workflow:**
```
Test Run → Failure Detected → AI API Analyzes → Creates PR with Fix → Review & Merge
```

**Pros:**
- Fully automated
- Fast feedback loop
- No manual intervention needed

**Cons:**
- Requires AI API key (OpenAI, Anthropic, etc.)
- May need approval for auto-generated PRs

### Option 2: Failure Collection & Scheduled Healing

**Workflow:**
```
Test Run → Failure Detected → Store in Database → Scheduled Job Heals → Creates PR
```

**Pros:**
- Batch processing
- Cost-effective
- Can review multiple fixes at once

**Cons:**
- Delayed healing
- Requires database/storage

### Option 3: Manual Review Workflow

**Workflow:**
```
Test Run → Failure Detected → Create Issue/PR → Developer Reviews → Manual Fix
```

**Pros:**
- Full control
- No AI costs
- Human oversight

**Cons:**
- Manual intervention required
- Slower feedback

## 🚀 Implementation: GitHub Actions Example

### Basic CI/CD Workflow

```yaml
name: Playwright Tests with Auto-Healing

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]
  schedule:
    # Run healing job daily at 2 AM UTC
    - cron: '0 2 * * *'

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      
      - name: Run Playwright tests
        id: test
        continue-on-error: true
        run: npm test
      
      - name: Upload test results
        if: failure()
        uses: actions/upload-artifact@v3
        with:
          name: test-results
          path: |
            test-results/
            healing-report.json
      
      - name: Check for healing report
        if: failure() && steps.test.outcome == 'failure'
        id: check_healing
        run: |
          if [ -f "healing-report.json" ]; then
            echo "healing_needed=true" >> $GITHUB_OUTPUT
          fi
      
      - name: Trigger Auto-Healing
        if: steps.check_healing.outputs.healing_needed == 'true'
        uses: actions/github-script@v6
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          script: |
            // Create an issue for manual review or trigger healing workflow
            github.rest.issues.create({
              owner: context.repo.owner,
              repo: context.repo.repo,
              title: `[Auto-Heal] Test failures detected - ${context.sha.substring(0, 7)}`,
              body: `Tests failed and healing-report.json was generated.\n\nSee: healing-report.json\n\nRun: npm run heal:mcp\n\nThen ask Cursor: "Heal the failure in healing-report.json using MCP Playwright"`
            });
```

### Automated Healing Workflow (With AI API)

```yaml
name: Auto-Heal Test Failures

on:
  workflow_run:
    workflows: ["Playwright Tests with Auto-Healing"]
    types:
      - completed
  issues:
    types: [opened]
    labels: ["auto-heal"]

jobs:
  heal:
    runs-on: ubuntu-latest
    if: github.event.workflow_run.conclusion == 'failure'
    steps:
      - uses: actions/checkout@v3
        with:
          ref: ${{ github.event.workflow_run.head_branch }}
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Download test artifacts
        uses: actions/download-artifact@v3
        with:
          name: test-results
          path: ./
      
      - name: Run Auto-Healing Script
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
          # Or use ANTHROPIC_API_KEY for Claude
        run: |
          node scripts/auto-heal-ci.js
      
      - name: Create Pull Request with Fixes
        uses: peter-evans/create-pull-request@v5
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          commit-message: "fix: auto-heal test selectors"
          title: "Auto-heal: Fix broken test selectors"
          body: |
            This PR contains auto-healed selectors based on test failures.
            
            **Changes:**
            - Updated selectors in selectors.js
            - Fixed based on healing-report.json analysis
            
            **Review required before merging.**
          branch: auto-heal/fix-selectors-${{ github.run_number }}
          delete-branch: true
```

## 🔧 Auto-Healing CI Script

Create `scripts/auto-heal-ci.js`:

```javascript
#!/usr/bin/env node
/**
 * CI/CD Auto-Healing Script
 * 
 * This script runs in CI/CD to automatically heal test failures
 * using an AI API (OpenAI, Anthropic, etc.)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPORT_PATH = path.join(__dirname, '..', 'healing-report.json');
const SELECTORS_PATH = path.join(__dirname, '..', 'selectors.js');

async function healWithAI() {
  if (!fs.existsSync(REPORT_PATH)) {
    console.log('No healing-report.json found. No healing needed.');
    return;
  }

  const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf-8'));
  const selectors = fs.readFileSync(SELECTORS_PATH, 'utf-8');

  // Use AI API to analyze and fix
  const prompt = `You are a test automation expert. A Playwright test failed with the following context:

FAILED ELEMENT: ${report.label}
FAILED SELECTOR: ${report.selector}
ERROR: ${report.error}
URL: ${report.url}

Current selectors.js content:
\`\`\`javascript
${selectors}
\`\`\`

DOM Snippet:
\`\`\`html
${report.dom.substring(0, 2000)}
\`\`\`

Task: Update the selector in selectors.js to fix the failing test. Return ONLY the updated selectors.js file content, nothing else.`;

  // Call AI API (example with OpenAI)
  const fixedSelectors = await callAIAPI(prompt);
  
  // Write fixed selectors
  fs.writeFileSync(SELECTORS_PATH, fixedSelectors);
  console.log('✅ Selectors updated by AI');
}

async function callAIAPI(prompt) {
  // Example: OpenAI API
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a test automation expert specializing in Playwright selectors.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
    }),
  });

  const data = await response.json();
  return data.choices[0].message.content;
}

healWithAI().catch(console.error);
```

## 📊 Complete CI/CD Pipeline Flow

```
┌─────────────────┐
│  Code Push/PR   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Run Tests      │
│  (Playwright)   │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
  ✅ Pass   ❌ Fail
    │         │
    │         ▼
    │   ┌─────────────────┐
    │   │ Auto-Healer     │
    │   │ Captures        │
    │   │ healing-report  │
    │   └────────┬────────┘
    │            │
    │            ▼
    │   ┌─────────────────┐
    │   │ AI API Analyzes │
    │   │ & Fixes         │
    │   └────────┬────────┘
    │            │
    │            ▼
    │   ┌─────────────────┐
    │   │ Create PR       │
    │   │ with Fixes      │
    │   └────────┬────────┘
    │            │
    │            ▼
    │   ┌─────────────────┐
    │   │ Review & Merge  │
    │   └────────┬────────┘
    │            │
    └────────────┘
         │
         ▼
    ┌─────────┐
    │ Deploy  │
    └─────────┘
```

## 🔐 Environment Variables

Add these secrets to your CI/CD platform:

```bash
# For AI-based healing
OPENAI_API_KEY=sk-...          # Or use ANTHROPIC_API_KEY
# GITHUB_TOKEN is usually auto-provided
```

## 📝 Best Practices

### 1. **Healing Approval Process**
- Always create PRs for auto-healed changes
- Require at least one reviewer approval
- Add labels like `auto-healed` for tracking

### 2. **Failure Thresholds**
- Only heal if < 50% of tests fail (avoid mass failures)
- Skip healing for flaky tests (use retry logic first)
- Set maximum healing attempts per day

### 3. **Monitoring**
- Track healing success rate
- Log all healing attempts
- Alert on repeated failures

### 4. **Cost Management**
- Cache AI API responses
- Batch multiple failures together
- Use cheaper models for simple fixes

## 🛠️ Alternative: Self-Hosted Healing Service

For teams without AI API access:

```yaml
# Use a self-hosted service that runs Cursor-like healing
- name: Trigger Healing Service
  run: |
    curl -X POST https://your-healing-service.com/heal \
      -H "Content-Type: application/json" \
      -d @healing-report.json
```

## 📚 Integration Examples

### GitLab CI

```yaml
test:
  stage: test
  script:
    - npm ci
    - npx playwright install --with-deps
    - npm test || true
    - |
      if [ -f "healing-report.json" ]; then
        # Trigger healing job
        curl -X POST "$CI_API_V4_URL/projects/$CI_PROJECT_ID/trigger/pipeline" \
          -F "token=$HEALING_TRIGGER_TOKEN" \
          -F "ref=$CI_COMMIT_REF_NAME"
      fi
  artifacts:
    when: on_failure
    paths:
      - healing-report.json
      - test-results/
```

### Jenkins Pipeline

```groovy
pipeline {
    agent any
    stages {
        stage('Test') {
            steps {
                sh 'npm ci'
                sh 'npx playwright install --with-deps'
                sh 'npm test || true'
            }
            post {
                failure {
                    script {
                        if (fileExists('healing-report.json')) {
                            // Trigger healing job
                            build job: 'auto-heal-tests', 
                                  parameters: [string(name: 'BRANCH', value: env.BRANCH_NAME)]
                        }
                    }
                }
            }
        }
    }
}
```

## 🎯 Recommended Setup

For most teams, we recommend:

1. **Development**: Use Cursor MCP for interactive healing
2. **CI/CD**: Use automated healing with AI API + PR creation
3. **Review**: Require human approval for all auto-healed changes
4. **Monitoring**: Track healing metrics and success rates

## 📊 Metrics to Track

- Healing success rate
- Time to heal
- Number of auto-healed PRs
- Test stability improvement
- Cost per healing

---

**Next Steps:**
1. Choose your healing approach (automated vs manual)
2. Set up CI/CD workflow
3. Configure AI API keys (if using automated)
4. Test the workflow with intentional failures
5. Monitor and iterate
