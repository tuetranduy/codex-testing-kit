---
name: exploratory-tester
description: Use when the user asks to test a website or UI from generated manual test cases with Playwright MCP, including requests for headful/headless exploratory execution and evidence.
---

# Exploratory Tester

Execute the Markdown test cases produced by `$generate-manual-testcases-rbt` or `$rbt-manual-testing` against the real website with Playwright MCP. This is browser execution and evidence collection, not automation-code generation.

## Inputs and mode

1. Use the test-case file explicitly named by the user. If none is named, use a clearly identified `test_cases_*.md`; if more than one is plausible, ask which one. Do not silently generate or rewrite test cases.
2. Confirm the target URL, environment, authentication/session, and safe synthetic test data from the request or test-case file. Ask for missing access; never guess credentials or use real patient data.
3. Ask once: `Browser mode: headful (default) or headless?` If no preference is provided, use headful. Headless is allowed only after a headed run passes 100% or in CI/CD, per the project Playwright rules; otherwise explain the constraint and use headful.

## Browser setup

Use the available Playwright MCP browser tools. After the first `browser_navigate(url)`, immediately call `browser_resize(width=1920, height=1080)`, then inspect with a snapshot or screenshot. Use the headed browser for setup and debugging.

Use the live DOM to choose locators, in this order: role, label, placeholder, text, test id, then CSS only as a last resort. Verify important locators are unique and interact with the intended element. Use Playwright auto-waiting and web-first assertions; never use `waitForTimeout`, custom sleeps, or guessed selectors.

## Execution

For each in-scope test case:

1. Start from its precondition and isolate state where practical. Follow every documented step and keep the expected result unchanged.
2. Observe the UI, URL, visible text, DOM counts, dialogs, console errors, and relevant network failures when available. Record expected and actual results separately.
3. Take a precondition screenshot, screenshots at meaningful milestones, and a failure screenshot when useful—not one screenshot per click. Save evidence beside the report in `working-dir` with traceable names such as `<TC_ID>_step_01.png`.
4. Perform only a short, safe adjacent exploration suggested by the case’s risk or observable behavior. Record additional findings separately; do not roam into unrelated modules or perform destructive actions outside the case.

Assign status from observed evidence:

| Status | Use when |
|---|---|
| `PASS` | Every required expected result was observed. |
| `FAIL` | The observed result contradicts an expected result. |
| `BLOCKED` | Auth, environment, network, missing data, or an unresolved requirement prevents execution. |
| `SKIPPED` | The user explicitly excludes the case. |

Do not call a case `PASS` because navigation succeeded, a control existed, or a step was not inspected. Preserve failures and blockers with their evidence.

## Report handoff

After all requested cases finish, invoke `$generate-html-test-report` before replying. Pass it the test-case source, execution mode, per-case statuses, expected/actual/evidence notes, screenshot paths, and any blockers. It must create the HTML report in `working-dir` using `working-dir/KYSANA_PATIENTS_TC_079_report.html` as the visual reference. Do not generate a report before testing is complete.

Return the report link, browser mode, PASS/FAIL/BLOCKED/SKIPPED counts, and a short list of known limitations. Keep credentials, tokens, and secrets out of notes, screenshots, and reports.

## Common mistakes

- Defaulting to headless or skipping the mode question.
- Failing to resize immediately after the first navigation.
- Guessing locators, using fixed sleeps, or trusting stale test-case selectors.
- Changing expected results to make a failure pass.
- Treating an auth or environment problem as `SKIPPED` instead of `BLOCKED`.
- Capturing evidence with real personal data or secret values.
