---
name: generate-testcases-from-requirements
description: Generate manual test cases quickly from requirements (QUICK mode — without going through the 6-step process).
---

> **REQUIRED (MANDATORY SKILL):** You MUST load and carefully read the content of the skill **`$rbt-manual-testing`** (at `.agents/skills/rbt-manual-testing/SKILL.md`) before starting to perform this task. Use the skill's **Mode QUICK** .

# Workflow: Generate Manual Test Cases Quickly from Requirements

This workflow uses **Mode QUICK** of skill `$rbt-manual-testing` to quickly generate test cases from existing requirements.

## ⚠️ Principle

- **Mode:** QUICK (only 1 turn, no waiting for user in the middle)
- Suitable for simple modules, requirements are clear
- If requirements are detected too complicated or ambiguous → **automatically switches to FULL RBT** and notify user
- All output in **English**

## Steps to implement

1. **Read and understand requirements** provided by user
2. **Identify main flows:** Happy Path, Negative Path, Boundary Cases, Edge Cases
3. **Apply automated test case design techniques:**
   - Equivalence Partitioning (EP)
   - Boundary Value Analysis (BVA)
   - Decision Table (if there are many rules)
   - State Transition (if there is a workflow)
4. **Validation specialized for each field (Field-Level Validation - 15 Field Types):**
   - List all input fields on form/UI
   - Generate validation TCs **separately for EACH field** according to specific characteristics (Text, Email, Phone, Date, Number, Dropdown, Checkbox/Radio, File Upload, Password, Textarea, OTP/MFA, Date Range, Rich Text, Multi-Select, Range Slider)
   - Apply **Field-Level Validation Checklist** table in skill `$rbt-manual-testing` to select appropriate validation
   - **NO** combines multi-field validation into 1 test case
5. **In-depth & Non-Functional Scenarios Coverage:**
   - Race Condition / Double Submit (double click submit button, concurrent edit)
   - Session & Network Resilience (session timeout mid-form, loss of network, slow 3G)
   - Localization & UTF-8 / Emoji (Vietnamese with accents, emoji, multilingual characters)
   - Keyboard Accessibility (Tab navigation, Enter/Space key, Focus state)
6. **Generate test cases with full fields & Metadata Automation:**
   - TC ID (format: `[PROJECT]_[MODULE]_TC_[NUMBER]`)
   - Module, Test Scenario, Pre-conditions, Test Steps, Expected Results, Test Data (specific), Priority
   - Full metadata attached: `Automatable`, `Auto Type`, and `@Tags`
7. **Run Self-Quality Gate (5 criteria):** Review 100% of test cases before exporting results.

## Output Standard table (full Metadata normalization)

```markdown
| TC ID | Module | Test Scenario | Pre-Condition | Test Steps | Expected Result | Test Data | Priority | Automatable | Auto Type | Tags |
```

> **Explanation Metadata Automation:**
> - **Automatable:** `Yes` / `No` / `Partial` (Degree feasible to write automated scripts)
> - **Auto Type:** `UI` / `API` / `Unit` / `N/A` (Suitable automation type)
> - **Tags:** `@Smoke`, `@Regression`, `@CriticalPath`, `@Security`, `@Boundary`

## Important rule

- Test Data must be specific: `test_login_01@domain.com`, not a "valid email"
- Must include Positive, Negative, Boundary, and Edge cases
- Each input field must have its own validation TCs (do not combine multiple fields into 1 TC)
- TC ID in a uniform format prescribed by the user or default `[PROJECT]_[MODULE]_TC_[NUMBER]`
- Run Self-Quality Gate to check quality before handing over
- If there are too many TCs → divide into Part 1, Part 2 and ask user

## When to switch to FULL RBT

Agent **automatically proposes to switch mode** if detected:
- Vague requirements, need to ask Q&A
- Large scope (>3 modules)
- Complex business logic, many overlapping conditions
- User requires Traceability Matrix or Risk Assessment
