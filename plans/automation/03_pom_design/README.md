# Step 3: Structural design POM (POM Design)

**Workflow:** `$generate-automation-from-testcases` (continued)
**Skill:** `$qa-automation-engineer`

---

## Purpose

After AI has collected locators from the real DOM in Step 2, this step guides AI to shape the **Class Page** according to POM standard. The goal is to allocate the correct file and function name with a clear meaning **before** installs the test logic.

## How to use

1. Make sure to review and confirm the locators from Step 2.
2. Send file `prompt.txt` to AI.
3. AI will outline:
   - Page class name + file path
   - Locator declarations (from Step 2)
   - Method signatures + body
4. Review architecture POM → go to Step 4.

## Naming rules

| Ingredients | Rules | Example |
|---|---|---|
| **Class name** | PascalCase + suffix `Page` | `LoginPage`, `CustomerFormPage` |
| **Locator** | camelCase, element description | `emailInput`, `submitButton` |
| **Method** | camelCase, describes business actions | `fillLoginForm()`, `verifySuccessToast()` |
| **File** | According to convention framework | `LoginPage.ts` / `LoginPage.java` |

## Note

- This step only designs **Page classes**, NOT generating test scripts.
- Method should return `this` or target Page (fluent pattern) to chain.
- Comply with the rules in `.agents/rules/automation_rules.md`.
