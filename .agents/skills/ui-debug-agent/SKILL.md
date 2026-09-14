---
name: ui-debug-agent
description: Skill to inspect web/mobile applications using browser tools, analyze DOM elements, identify stable locators, debug UI automation failures, and support generation of Page Object classes.
---

# UI Debug Agent

## Description

Specialized skills help agents inspect web/mobile applications directly on real browsers, analyze DOM, collect stable locators, and debug UI automation issues.

Agent can:

- Open real browser, navigate to any URL
- Inspect DOM elements — determine attributes, hierarchy, state
- Collect stable locators for Playwright, Selenium, Appium
- Debug automation failures (element not found, click intercepted, timeout)
- Capture UI state (snapshot, screenshot) for analysis
- Analyze dynamic content, iframe, shadow DOM, SPA navigation

---

## When to Use

Use this skill when:

- Need **discover UI** of a new website/module
- Need **find locator** for a specific element
- Need **debug** test automation fails due to UI changes
- Need **verify** Does locator work on actual DOM
- Need **analyze DOM** to understand UI structure (forms, tables, modals)
- Need **capture evidence** (screenshot) for test report

Trigger keywords: "inspect UI", "find locator", "debug element", "open browser view", "inspect DOM"

---

## MCP Command Sequence (REQUIRED)

When using Playwright MCP to debug UI, **ALWAYS** follows the order:

```
1. browser_navigate(url) → Open page
2. browser_resize(1920, 1080)      → Desktop viewport
3. browser_wait_for(text/time) → Wait for page load
4. browser_snapshot() → Collect DOM (used to analyze + find locator)
5. browser_click/type/hover(ref) → Interaction (if needed)
6. browser_take_screenshot() → Take a photo (evidence upon failure or milestone)
```

### Important rule:

| Rules | Details |
|---|---|
| **DO NOT navigate again** if already on the correct page | Avoid unintentional reloads |
| **ALWAYS resize** immediately after navigate | `browser_resize(1920, 1080)` — ensures desktop viewport |
| **ALWAYS wait** before snapshot | Wait for the page to load completely |
| **Using snapshots to analyze** | Snapshot returns accessibility tree — fast, accurate, has `ref` for interaction |
| **Use screenshot to report** | Screenshot is an image — used when visual evidence is needed |

---

## Snapshot vs Screenshot

| | `browser_snapshot` | `browser_take_screenshot` |
|---|---|---|
| **Returns** | Accessibility tree (text + ref IDs) | Image (PNG/JPEG) |
| **Purpose** | Analyze DOM, find locator, identify element | Visual evidence, reports, debug layout |
| **When to use** | ⭐ Always use before interacting | Only if there is a failure or an important milestone |
| **There are refs to interact** | ✅ Yes — use ref to click/type/hover | ❌ No — just an image |
| **Speed** | Fast | Slower |

**Rule:** Prioritize `snapshot` for analysis, use `screenshot` for evidence.

---

## Inspect UI Process

### 1. Open & Prepare the page

```
browser_navigate → URL target
browser_resize → 1920 × 1080
browser_wait_for → wait for the page indicator to load (text or time)
```

If the page requires login:
- Ask user credentials OR use existing fixture in project
- **DO NOT read file `.env` directly** (security rule)

### 2. Collect DOM Structure

```
browser_snapshot → accessibility tree
```

From snapshot, define:
- **Elements main:** buttons, inputs, links, headings, tables
- **A Important attributes:** role, name, label, placeholder, testid
- **Hierarchy:** parent → child relationships
- **State:** visible, enabled, disabled, checked, expanded

### 3. Determine Locators

For each element that needs locator, apply **priority order** according to framework:

**Playwright:**

| Priorities | Locator | Example | When to use |
|---|---|---|---|
| 1 ⭐ | `getByRole()` | `getByRole('button', {name: 'Submit'})` | Element has a clear role + accessible name |
| 2 | `getByLabel()` | `getByLabel('Email')` | Form input has label |
| 3 | `getByPlaceholder()` | `getByPlaceholder('Enter email')` | Input has placeholder, no label |
| 4 | `getByText()` | `getByText('Welcome back')` | Text content unique |
| 5 | `getByTestId()` | `getByTestId('submit-btn')` | Element has data-testid attribute |
| 6 | CSS | `page.locator('.submit-button')` | There are no matching semantic options |
| 7 | XPath | `page.locator('//div[@class="x"]')` | Last resort — avoid using |

**Selenium:**

| Priorities | Locator | Example |
|---|---|---|
| 1 ⭐ | `By.id()` | `By.id("email")` |
| 2 | `By.cssSelector("[data-testid]")` | `By.cssSelector("[data-testid='submit']")` |
| 3 | `By.name()` | `By.name("username")` |
| 4 | `By.cssSelector()` | `By.cssSelector(".login-form button")` |
| 5 | `By.xpath()` | `By.xpath("//button[text()='Login']")` |

**Appium (Mobile):**

| Priorities | Locator | Example |
|---|---|---|
| 1 ⭐ | Accessibility ID | `MobileBy.accessibilityId("loginButton")` |
| 2 | ID (resource-id) | `MobileBy.id("com.app:id/login_btn")` |
| 3 | Name | `MobileBy.name("Login")` |
| 4 | XPath (relative) | `MobileBy.xpath("//android.widget.Button[@text='Login']")` |

### 4. Verify Locator

After determining the locator, **is required to verify** on the actual DOM:

```
browser_snapshot → find element by ref
browser_click/type(ref) → try interaction
browser_snapshot → confirm result
```

**Locator is accepted when:**
- [ ] Unique on the page (only matches 1 element)
- [ ] Stable over multiple reloads
- [ ] Does not contain dynamic classes (css-xxx, sc-xxx, MuiXxx-root)
- [ ] Does not contain positional xpath (//div[3]/button[2])
- [ ] Does not depend on auto-generated attribute

---

## Handle special situations

### Page requires login
- Use existing login fixture in the project or ask user credentials
- **DO NOT read .env directly**
- After logging in, navigate to the page you want to inspect

### Modal / Dialog / Popup
- Modal is usually overlay on the main page
- `browser_snapshot` will see modal content in the accessibility tree
- Interact with modal elements using refs from snapshot
- Wait for modal animation to complete before interacting

### Iframe
- `browser_snapshot` may not see content in iframe
- Use `browser_evaluate` to switch to iframe:
  ```javascript
  () => document.querySelector('iframe').contentDocument.body.innerHTML
  ```
- Or use Playwright frame locator: `page.frameLocator('#iframe-id')`

### Shadow DOM
- Playwright `locator()` automatically pierce shadow DOM
- Selenium needed `shadowRoot.findElement()`
- `browser_snapshot` can see shadow DOM content depending on MCP version

### Dynamic Content (SPA / AJAX)
- Wait for content to load with `browser_wait_for(text)` before taking snapshot
- If content loads lazy → scroll down first, then snapshot
- If content changes over time → take snapshot multiple times

### Tables / Lists (many repeating elements)
- Define pattern locator for row/cell
- Use `nth()` or `filter()` to target specific element
- Example Playwright: `page.getByRole('row').filter({hasText: 'John'}).getByRole('button', {name: 'Edit'})`

### Element is covered (Overlay / Toast)
- Check z-index, opacity, visibility in the DOM
- Wait for the overlay to disappear: `browser_wait_for(textGone: 'Loading...')`
- If toast notification covers the button → wait for toast timeout

---

## Anti-Patterns (FORBIDDEN)

| ❌ Wrong | ✅ Yes | Reason |
|---|---|---|
| Guess locator from feature name | Inspect the actual DOM then get the locator | Locator 100% accurate |
| Use screenshot to select locator | Use snapshot (accessibility tree) | Snapshots have refs, screenshots do not |
| Copy locator from old code without verification | Always verify locator on current browser | DOM may have changed |
| Use dynamic class `.css-1abc` | Use role/label/testid | Dynamic class changes every build |
| Use positional xpath `//div[3]` | Use relative xpath or CSS | Positional xpath fragile |
| Take screenshots continuously | Only screenshot when fail or milestone | Waste of resources, slow |
| Navigate again when you are on the correct page | Only navigate when you need to change the URL | Avoid unnecessary reloads |

---

## Output

This skill can return:

- **Locator recommendations** — primary + fallback table for each element
- **DOM analysis** — element structure, attributes, state, hierarchy
- **Page Object suggestions** — appropriate class structure for the inspected page
- **Screenshots** — visual evidence at milestones
- **Debug findings** — cause element not found / click failed + how to fix

---

## Rules References

Agent MUST comply with detailed rules:

- `.agents/rules/locator_strategy.md` — Master locator priority map
- `.agents/rules/playwright_rules.md` — Playwright browser setup and locator rules
- `.agents/rules/selenium_rules.md` — Selenium locator and wait rules
- `.agents/rules/appium_rules.md` — Appium mobile locator rules
- `.agents/rules/automation_rules.md` — General automation best practices
