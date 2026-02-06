# Testing GitHub Actions Auto-Healing Workflow

This guide shows you how to test the GitHub Actions workflow locally and in GitHub.

## 🧪 Testing Locally (Before Pushing)

### Option 1: Use act (GitHub Actions Local Runner)

Install act:
```bash
# Windows (using Chocolatey)
choco install act-cli

# Or download from: https://github.com/nektos/act/releases
```

Test the workflow:
```bash
# Dry run (see what would happen)
act -l

# Run the test job
act push -j test

# Run with secrets (create .secrets file)
echo "OPENAI_API_KEY=sk-your-key" > .secrets
act push -j test --secret-file .secrets
```

### Option 2: Simulate Locally

1. **Create a test failure:**
```bash
# Break a selector
# Edit selectors.js: change searchBox to '#broken-selector'

# Run tests to generate healing-report.json
npm test

# Verify healing-report.json exists
cat healing-report.json
```

2. **Test the healing script:**
```bash
# Set API key
export OPENAI_API_KEY=sk-your-key-here

# Run healing
npm run heal:ci

# Check if selectors.js was updated
git diff selectors.js
```

## 🚀 Testing in GitHub Actions

### Step 1: Push to GitHub

```bash
# Make sure you're in a git repo
git init  # if not already initialized
git add .
git commit -m "Add auto-healing workflow"
git remote add origin https://github.com/yourusername/your-repo.git
git push -u origin main
```

### Step 2: Add Secrets

1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add:
   - **Name:** `OPENAI_API_KEY`
   - **Value:** Your OpenAI API key (starts with `sk-`)
5. Click **Add secret**

### Step 3: Trigger the Workflow

**Option A: Push code (automatic trigger)**
```bash
# Make a small change
echo "# Test" >> README.md
git add .
git commit -m "Trigger workflow"
git push
```

**Option B: Manual trigger**
1. Go to **Actions** tab in GitHub
2. Click **Playwright Tests with Auto-Healing**
3. Click **Run workflow**
4. Select branch and click **Run workflow**

**Option C: Create intentional failure**
```bash
# Break a selector to test healing
# Edit selectors.js
git add .
git commit -m "Test: Break selector for auto-healing"
git push
```

### Step 4: Monitor the Workflow

1. Go to **Actions** tab
2. Click on the running workflow
3. Watch the jobs:
   - **Run Tests** - Should run first
   - **Auto-Heal** - Runs if tests fail and healing-report.json exists

### Step 5: Check Results

**If tests pass:**
- Workflow completes successfully
- No healing needed

**If tests fail:**
- **Test job** uploads artifacts
- **Issue created** (if healing-report.json exists)
- **Auto-heal job** runs (if OPENAI_API_KEY is set)
- **PR created** with fixes (if healing succeeds)

## 📋 What to Expect

### Successful Test Run
```
✅ Run Tests
   - All tests pass
   - No artifacts uploaded
   - Workflow completes
```

### Failed Test Run (Without Healing)
```
❌ Run Tests
   - Tests fail
   - Artifacts uploaded
   - Issue created
   - Auto-heal job skipped (no API key or no healing-report.json)
```

### Failed Test Run (With Healing)
```
❌ Run Tests
   - Tests fail
   - Artifacts uploaded
   - Issue created
   
✅ Auto-Heal
   - Downloads artifacts
   - Calls AI API
   - Updates selectors.js
   - Creates PR with fixes
```

## 🔍 Debugging

### Check Workflow Logs
1. Go to **Actions** → Click workflow run
2. Click on the job (e.g., "Run Tests")
3. Expand steps to see logs

### Common Issues

**Issue: "healing_needed not found"**
- Fix: Make sure the check_healing step runs
- Check: `if: always()` condition

**Issue: "Auto-heal job not running"**
- Check: OPENAI_API_KEY secret is set
- Check: healing-report.json exists in artifacts
- Check: Job condition: `if: needs.test.result == 'failure'`

**Issue: "PR not created"**
- Check: GITHUB_TOKEN permissions
- Check: Branch protection rules
- Check: Auto-heal job succeeded

### Test the Healing Script Locally

```bash
# 1. Create a failure
# Edit selectors.js to break a selector

# 2. Run tests to generate healing-report.json
npm test

# 3. Test healing (with API key)
export OPENAI_API_KEY=sk-your-key
npm run heal:ci

# 4. Verify
git diff selectors.js
```

## 🎯 Quick Test Scenario

1. **Break a selector:**
```javascript
// In selectors.js, change:
searchBox: '#broken-selector-for-testing',
```

2. **Commit and push:**
```bash
git add selectors.js
git commit -m "Test: Break selector for GitHub Actions"
git push
```

3. **Watch GitHub Actions:**
   - Go to Actions tab
   - See workflow run
   - Check if healing happens
   - Review created PR

4. **Verify the fix:**
   - Check the PR
   - Review selector changes
   - Merge if correct
   - Tests should pass on next run

## 📊 Workflow Status

After pushing, you'll see:
- ✅ Green checkmark = All tests passed
- ❌ Red X = Tests failed (healing may trigger)
- 🟡 Yellow circle = Workflow running

## 🔗 Useful Links

- **Workflow runs:** `https://github.com/yourusername/your-repo/actions`
- **Workflow file:** `.github/workflows/playwright-auto-heal.yml`
- **Secrets:** `https://github.com/yourusername/your-repo/settings/secrets/actions`

---

**Ready to test?** Push your code and watch the magic happen! 🚀
