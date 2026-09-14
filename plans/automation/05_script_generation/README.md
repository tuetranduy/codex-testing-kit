# Step 5: Automation code generation (Script Generation)

**Workflow:** `$generate-automation-from-testcases` (continued)
**Skill:** `$qa-automation-engineer`

---

## Purpose

Core step — AI combines POM (Step 3) and Data Strategy (Step 4) to generate a complete Test script file, run the test, and self-correct if fail. fail.

## How to use

1. Send file `prompt.txt` to AI.
2. WHO will:
   - Generate a complete Test script file
   - **Automatically run the test** using the terminal
   - If it fails → **self-read log, self-correct, self-rerun**
   - Repeat until PASS is stable
3. When testing PASS → go to Step 6.

## Code Pattern: Arrange → Act → Assert

```
Arrange: Setup data, initialize pages
Act: Perform action
Assert: Check results
```

## Self-fix Loop

WHO performs the loop:
```
Generate code → Run test → FAIL?
    ├── Read error log
    ├── Analyze root cause
    ├── Edit code
    └── Run again → PASS? → DONE ✅
```

## Note

- AI will **not ask user** during the self-fix process (unless it encounters conflicting business rules).
- Required Smart Waits — see `.agents/rules/playwright_rules.md` or `.agents/rules/selenium_rules.md`.
- Every test case must have a clear **assertion** at the end.
