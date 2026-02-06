# Amazon Test Suite - Auto-Healing Demo

This test suite demonstrates auto-healing capabilities using Amazon.com as the test application. The tests are designed to potentially fail when Amazon updates their page structure, allowing MCP Playwright to demonstrate its healing capabilities.

## 📋 Test Files

1. **`amazon-search.spec.js`** - Search functionality tests
2. **`amazon-cart.spec.js`** - Shopping cart tests
3. **`amazon-navigation.spec.js`** - Navigation and header tests
4. **`amazon-product-page.spec.js`** - Individual product page tests
5. **`amazon-filters.spec.js`** - Search filter tests

## 🚀 Running Tests

### Run All Amazon Tests
```bash
npm test -- tests/amazon-*.spec.js
```

### Run Specific Test File
```bash
npm test -- tests/amazon-search.spec.js
```

### Run in UI Mode (Recommended for Debugging)
```bash
npm run test:ui -- tests/amazon-*.spec.js
```

### Run in Headed Mode (See Browser)
```bash
npm run test:headed -- tests/amazon-*.spec.js
```

## 🎯 Making Tests Fail (For Demo)

To demonstrate auto-healing, you can intentionally break selectors:

### Method 1: Break Selectors in `selectors.js`
```javascript
// Change this:
searchBox: '#twotabsearchtextbox',

// To something wrong:
searchBox: '#wrong-selector-that-does-not-exist',
```

### Method 2: Amazon Updates Their Site
- Amazon frequently updates their page structure
- Selectors may naturally fail when Amazon deploys changes
- This is a real-world scenario!

## 🔧 When Tests Fail

1. **Test fails** → `healing-report.json` is automatically created
2. **Get healing prompt:**
   ```bash
   npm run heal:mcp
   ```
3. **In Cursor Composer (`Cmd + I`):**
   ```
   "Heal the failure in healing-report.json using MCP Playwright"
   ```
4. **Cursor will:**
   - Read the failure context
   - Use MCP to open Amazon in a browser
   - Inspect the live page
   - Find the correct selector
   - Update `selectors.js`
5. **Verify the fix:**
   ```bash
   npm test -- tests/amazon-*.spec.js
   ```

## 📝 Test Scenarios

### Search Tests
- Search for products
- Verify search results display
- Check product titles and prices
- Navigate to product pages

### Cart Tests
- View cart icon
- Add products to cart
- Navigate to cart page

### Navigation Tests
- Verify logo display
- Access account menu
- Navigate to sign-in page

### Product Page Tests
- View product details
- Interact with add to cart
- Use buy now button
- Select quantity

### Filter Tests
- View filter sidebar
- Interact with filter checkboxes

## ⚠️ Important Notes

1. **Rate Limiting**: Amazon may rate-limit requests. Run tests with delays if needed.
2. **Dynamic Content**: Amazon uses dynamic loading. Tests include appropriate waits.
3. **Selectors May Change**: Amazon updates their site frequently. This is intentional for demo purposes!
4. **No Actual Purchases**: Tests don't complete purchases or add real items to cart.
5. **Respect Robots.txt**: These are educational tests. Don't abuse Amazon's servers.

## 🎓 Learning Objectives

This test suite helps you:
- Understand how auto-healing works
- See MCP Playwright in action
- Learn selector best practices
- Practice debugging with real-world scenarios
- Experience how AI can fix broken tests

## 🔄 Workflow Example

```
1. Run: npm test -- tests/amazon-search.spec.js
2. Test fails: "Search box selector not found"
3. Run: npm run heal:mcp
4. Copy prompt to Cursor
5. Cursor uses MCP to:
   - Open Amazon.com
   - Inspect the search box
   - Find correct selector: #twotabsearchtextbox
   - Update selectors.js
6. Run tests again: ✅ All pass!
```

## 📚 Next Steps

1. Run the tests to see them work
2. Break a selector intentionally
3. Watch auto-healing fix it with MCP
4. Modify tests for your own scenarios
5. Add more test cases

---

**Happy Testing! 🛒**
