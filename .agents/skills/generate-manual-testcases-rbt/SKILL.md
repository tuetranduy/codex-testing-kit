---
name: generate-manual-testcases-rbt
description: Use when generating high quality manual test cases according to the 6-step AI-RBT process from requirements, including website or UI exploration with Playwright MCP.
---

> **REQUIRED (MANDATORY SKILL):** You MUST load and carefully read the content of the skill **`$rbt-manual-testing`** (at `.agents/skills/rbt-manual-testing/SKILL.md`) before starting to perform this task. Use **Mode FULL RBT** of skill. Additionally, refer to the skill **`$requirements-analyzer`** to understand how to analyze the interface if needed.

# Workflow: Generate Manual Test Cases according to AI-RBT Framework (FULL RBT Mode)

This Workflow uses **Mode FULL RBT** of skill `$rbt-manual-testing` — process **AI-RBT (AI-Driven Risk-Based Testing)** includes 6 sequential steps to generate manual test cases from requirements documents.

> [!NOTE]
> **This stream is a Codex skill.** Follow the instructions in the skill, no need to read the file `prompt.txt`.
> If the QA team wants to use more detailed prompts, copy-paste sequentially from `plans/manual/01_context_and_roleplay/prompt.txt` to `plans/manual/06_template_mapping/prompt.txt`.

## ⚠️ Execution principles

- **Mode:** FULL RBT (6 sequential steps)
- **MANDATORY to run sequentially** step by step, DO NOT combine multiple steps
- **MUST stop** wait for user response at Step 2 (Q&A) and Step 4 (Review Scenarios)
- If user has not provided requirements, ask user to provide before starting
- All output in **English**

## Mandatory UI exploration tool

- When the task requires exploring or validating a website/UI, use **Playwright MCP** for browser navigation, DOM inspection, interaction, screenshots, and network evidence.
- Do not substitute browser-act, generic web fetching, or guessed DOM descriptions when Playwright MCP is available. If Playwright MCP is unavailable, report the blocker instead of silently switching tools.
- After the first Playwright navigation, immediately resize to `1920x1080`, then inspect the live page with a snapshot or screenshot. Prefer role, label, placeholder, text, and test-id locators; use CSS only as a last resort.

## Steps execute

Follow the detailed instructions in skill `$rbt-manual-testing` → section **Mode 2: FULL RBT**.

### Step 1: Create context (Context & Role-play)
1. Ask the user to provide: project name, system description, MVP goals, requirements documents
2. Read the document carefully, confirm understanding of the context
3. **Wait for user confirmation** → go to Step 2

### Step 2: Analyze requirements (Analysis & QnA)
1. Identify Happy Paths, Alternate Paths, Exception Paths
2. Detect Ambiguities (shortcomings, contradictions, unclear)
3. Ask numbered Q&A questions (Q1, Q2...) for user/PO/BA, with context + assumption
4. **STOP — Wait for the user to answer the question** → go to Step 3

### Step 3: Decompose the system (Decomposition)
1. Divide features into Modules / Sub-modules
2. Describe the function of each Module + Dependencies between them

### Step 4: Ensure coverage (Traceability)
1. Map Module → Request code (REQ-01, REQ-02...)
2. Cross-check deficiencies (Gap Analysis), list High-Level Scenarios
3. **Wait for user review** scenarios → go to Step 5

### Step 5: Generate detailed Test Cases (RBT & TC Generation)
1. Assess Risk Level (High/Medium/Low) for each Module.
2. Generate full test cases: Title, Pre-condition, Steps, Expected, Test Data, Priority.
3. Apply techniques: EP, BVA, Decision Table, State Transition.
4. **Validation specific to each field (Field-Level Validation - 15 Field Types):**
   - Lists all input fields on the form/UI under test.
   - Generate validation TCs **separately for each field** (Text, Email, Phone, Date, Number, Dropdown, Checkbox/Radio, File Upload, Password, Textarea, OTP/MFA, Date Range, Rich Text, Multi-Select, Range Slider).
   - Refers to **Field-Level Validation Checklist** table in skill `$rbt-manual-testing`.
   - **DO NOT** combines validation of multiple fields into 1 TC.
5. **In-depth & Non-Functional Scenarios Coverage:**
   - Double Submit / Race Condition (consecutive click submit button, concurrent edit).
   - Session & Network Resilience (session timeout mid-form, loss of network, slow 3G).
   - Localization & UTF-8 / Emoji (Vietnamese with accents, emoji, multilingual characters).
   - Keyboard Accessibility (Tab order, Enter/Space trigger, Focus state).
   - HTTP Status Codes (for API TCs: 200, 400, 401, 403, 404, 409, 422, 429, 500/503).
6. Test Data must be specific (no generic placeholders).
7. If there are too many → generate each Module, ask the user to continue.

### Step 6: Standardize Format & Metadata (Template Mapping)
1. Pack all test cases into a standard Markdown table with full metadata for Automation:
   `| TC ID | Module | Risk Level | Test Title | Pre-Condition | Test Steps | Expected Result | Priority | Test Data | Automatable | Auto Type | Tags |`
2. **Run Self-Quality Gate (5 criteria):** Unique TC ID, 1-to-1 Step-Expected matching, Concrete Test Data, Field Validation Coverage, and Automation Metadata Ready.
3. Export as Artifact (`test_cases_<module>.md`).

## Output

- Complete Markdown Test Cases table with Automation Metadata (`Automatable`, `Auto Type`, `Tags`), ready to copy to Excel/Jira/TestRail
- Traceability Matrix
- List of resolved Ambiguities
- Self-Quality Gate Verification report
