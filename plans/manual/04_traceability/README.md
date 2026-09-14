# Step 4: Ensuring coverage (Traceability & Gap Analysis)


---

## Purpose

Cross-check and set up **Ma Traceability Matrix (Traceability Matrix)** to ensure 100% of original requirements are covered by test scenarios (Test Scenarios).

## How to use

1. Send file `prompt.txt` after reviewing the decomposition results in Step 3.
2. AI will return:
   - **Traceability Matrix:** Map table REQ ID ↔ Module ↔ Scenario
   - **Gap Analysis:** Report shortcomings (if any)
   - **High-Level Scenarios:** List of high-level scenarios
3. **Careful review** list of scenarios:
   - Yes scenarios Is any missing?
   - Are there any redundant/duplicate scenarios?
   - Add more if necessary → Confirm → go to Step 5.

## ⚠️ Human Checkpoint

**This is the human checkpoint.** Reason:

- AI may miss specific edge cases of the project.
- Testers (humans) need to self-assess the **risk level** for each **module before** lets AI generate detailed test cases in Step 5.
- If a deficiency is detected, ask AI to add: *"Please add scenarios for case [X]"*.
