# Step 2: Analyze & Investigate UI (Analysis & UI Recon)

**Workflow:** `$generate-automation-from-testcases` (continued)
**Skill:** `$qa-automation-engineer` + `$ui-debug-agent`

---

## Purpose

Instead of humans having to manually Inspect DOM, this step assigns the task to AI **to open the process themselves browse**, navigate the web and extract real locators from the DOM. This is the step that differentiates the quality between "guess" automation and "real inspection" automation.

## How to use

1. Fill in the URL, test account and Test Cases in file `prompt.txt`.
2. Send to AI — AI will use Playwright/Selenium MCP to:
   - Automatically start the browser
   - Navigate according to test steps
   - Collect locators from the real DOM
3. Review the locators table AI returns.
4. If any locator is incorrect → ask AI to re-inspect that element.
5. Confirm → go to Step 3.

## Important note

- AI will use **Accessibility Tree** and **DOM inspection** to find the locator — no guessing.
- If you need to log in, provide a test account in the prompt.
- Default viewport **1920x1080** (desktop) according to the rules in the rules.
- AI prioritizes locators in order in `.agents/rules/locator_strategy.md`.
