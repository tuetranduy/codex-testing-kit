# Rules Specific to Playwright

> Applies when setting up and running automation with Playwright (TypeScript or Java).

## 1. Browser Setup (REQUIRED)

- **Viewport debug:** All UI debugging processes are required to run with the desktop viewport: **`1920x1080`**.
- **Playwright MCP — Required resize:** When using Playwright MCP to debug UI, **ALWAYS** call `browser_resize(width=1920, height=1080)` **immediately after opening the browser** (after the first `browser_navigate` command). This is mandatory and must not be skipped.
  ```
  Required order:
  1. browser_navigate(url) → open page
  2. browser_resize(width=1920, height=1080) → set viewport
  3. browser_snapshot() or browser_take_screenshot() → start inspect
  ```
- **Headed mode:** Required to open a browser with display (headed) during setup and debug test.
- **Headless mode:** Only allowed to use when:
  - Test has debug PASS 100% on headed mode
  - Or in the default CI/CD pipeline

## 2. Development & Element Finding Workflow

- Priority for use **Playwright MCP** to open the browser and interact with the target page.
- **Inspect actual DOM:** Verify and capture selector directly from browser DOM.
- **ABSOLUTELY NOT:**
  - Speculative locator
  - Blindly copy locator from old code without verifying
  - Based on URL / document without confirming existence on real UI

## 3. Locator Priority Order Playwright

Playwright provides a user-oriented semantic locator. Preferably used instead of CSS/XPath:

1. `getByRole()` — Best for semantic elements (buttons, links, headings...)
2. `getByLabel()` — Best for form fields with labels
3. `getByPlaceholder()` — Best for inputs with placeholder text
4. `getByText()` — Good best for text content
5. `getByTestId()` — Best when element has `data-testid`
6. `locator("css")` — Fallback when there is no better option than

Example:
```typescript
// True — Semantic locator
page.getByRole('button', { name: 'Login' })
page.getByLabel('Email')
page.getByPlaceholder('Enter password')

// False — Raw XPath/CSS when there is alternative semantic
page.locator('//button[@class="btn-login"]')
page.locator('.form-input:nth-child(2)')
```

## 4. Wait Strategy

**NGHIEM PROHIBITED:**
- `page.waitForTimeout()` — hard sleep
- `await new Promise(r => setTimeout(r, N))` — create your own delay
- Any way to fix the wait time

**USE:**
- Take advantage of Playwright's default auto-waiting
- Web-First Assertions:
  ```typescript
  await expect(locator).toBeVisible();
  await expect(locator).toBeEnabled();
  await expect(locator).toHaveText('Success');
  await expect(page).toHaveURL(/dashboard/);
  ```
- Only use `waitForSelector()` when `expect()` does not meet the special requirements

## 5. Test Structure

```typescript
test.describe('Module name', () => {
  test.beforeEach(async ({ page }) => {
    // Setup: navigate, login...
  });

  test('describe the behavior to be tested', async ({ page }) => {
    // Arrange: initialization page objects, data
    // Act: perform action
    // Assert: check results
  });
});
```

- Each test block must have a clear **assertion**
- Use `test.describe` to group tests by module
- Use `beforeEach` / `afterEach` to setup / teardown
