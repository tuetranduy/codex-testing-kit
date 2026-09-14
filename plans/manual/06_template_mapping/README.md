# Step 6: Standardize Format (Template Mapping)


---

## Purpose

Package all Test Cases generated in Step 5 into standard Markdown table, ready to copy to **Excel**, **Google Sheets**, or import straight up **Jira/TestRail/Xray/Zephyr**.

## How to use

1. Send file `prompt.txt` after reviewing test cases in Step 5.
2. AI will export the Markdown table with format:
   ```
   | TC ID | Module | Risk Level | Test Title | Pre-Condition | Test Steps | Expected Result | Priority | Test Data |
   ```
3. Copy the table results → paste into the test management tool.

## TC Rule ID

Default format: `[PROJECT]_[MODULE]_TC_[NUMBER]`

Example: `CRM_CUST_TC_001`, `CRM_LOGIN_TC_001`

If the project has its own ID convention, change it in the `[Custom]` section of prompt.txt.

## Handling when too long

If the total number of Test Cases > 30, AI will divide itself into **Part 1, Part 2...** and ask you before continuing. Guaranteed:
- No TC is missed between parts
- Continuous TC ID serial number between parts
