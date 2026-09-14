---
name: rbt-manual-testing
description: Skill to generate manual test cases with 2 modes — QUICK (quick generation from requirements) and FULL RBT (6-step AI-RBT process with risk assessment). Master skill for all manual test case tasks.
---

# RBT Manual Testing

## Description

This is **Master Skill** for all manual test case generation tasks. Skill offers **2** operating modes (modes) to suit all scale requirements:

| Mode | When to use | Time |
|------|-------------|-----------|
| **QUICK** | Simple module, need fast implementation, clear requirements | 1 turn (no user waiting) |
| **FULL RBT** | Complex module, need to analyze risks, large system | 6 sequential steps (with checkpoint) |

**Core principles:**
- **Human Strategy:** Humans define strategy, risk levels and standards
- **AI Execution:** AI performs analysis, writing TCs and checking vulnerabilities
- **Human Verification:** Humans check the results before finalizing

---

## When to Use

Use this skill when:

- Generate manual test cases from requirements / user stories
- Analyze requirements to detect ambiguity
- Decompose the system into modules / features
- Build traceability matrix
- Apply Risk-Based Testing (risk assessment for test cases)
- Standardize test cases to Markdown table (Jira/Excel format)
- Generate test cases quickly from simple requirements

**DO NOT** Use this skill when:

- Needed generate automation code → use `$qa-automation-engineer`
- Need to inspect DOM / generate locator → use `$ui-debug-agent` / `$smart-locator-agent`
- Just need to generate test data → use `$test-data-generator`

---

## Mode Routing — How to choose mode

Agent automatically selects mode based on **trigger keywords** and **context**:

### → Mode QUICK

Triggers when:
- User uses workflow `$generate-testcases-from-requirements`
- User says: "generate test cases quickly", "generate test cases from this requirement", "write test cases for the form..."
- Requirements are clear, small scope (1 module / 1 feature)
- User does not require risk analysis or formal process

### → Mode FULL RBT

Activates when:
- User uses workflow `$generate-manual-testcases-rbt`
- User says: "6-step process", "RBT analysis", "generate full test cases", "generate methodical TC"
- Large Scope (many, complex systems)
- User requires Traceability Matrix or Risk Level assessment
- Requirements are not clear, need to analyze Ambiguity

### → When unclear

If mode cannot be determined, agent **ask user**:
```
Which mode do you want to generate test cases?
1. QUICK — Quick generation from requirements (no analysis step)
2. FULL RBT — Full 6-step process (analysis → decomposition → RBT → TC generation)
```

---

# Mode 1: QUICK — Generate Test Cases Quickly

## Purpose

Generate test cases **quickly, with enough quality** from requirements/user stories are clear, suitable for simple modules or when immediate results are needed.

## Process (1 turn only)

**Agent right:**

1. **Read and understand the requirements** provided
2. **Identify the main flows:**
   - Happy Path (main flow)
   - Negative Path (wrong, missing data)
   - Boundary Cases (boundary values)
3. **Apply automatic** test case design technique:
   - **Equivalence Partitioning (EP):** Divide input into equivalent groups
   - **Boundary Value Analysis (BVA):** Test value at boundary
   - **Decision Table:** List condition combination (if there are multiple rules)
   - **State Transition:** Test state transition (if there is a workflow)
4. Field-Level Validation **Field-Level Validation:**
   - List **all input fields** on form/UI
   - Generate validation test cases **separately for EACH field** according to its own characteristics it
   - Apply validation checklist according to field type (see Field-Level Validation table below)
   - **DO NOT** combines validation of multiple fields into 1 test case
5. **Generate test cases** with full fields:
   - TC ID (format: `[PROJECT]_[MODULE]_TC_[NUMBER]`)
   - Module
   - Test Case Title / Test Scenario
   - Pre-conditions
   - Test Steps (numbered)
   - Expected Results (numbered accordingly)
   - Test Data (**must be specific**, no placeholder)
   - Priority (Critical / High / Medium / Low)
6. **Export to standard Markdown table** , ready to copy to Excel/Jira

## Output Standard table (fully standardized Metadata)

```markdown
| TC ID | Module | Test Scenario | Pre-Condition | Test Steps | Expected Result | Test Data | Priority | Automatable | Auto Type | Tags |
```

> **Explanation Metadata Automation:**
> - **Automatable:** `Yes` / `No` / `Partial` (Feasibility to write automatic script)
> - **Auto Type:** `UI` / `API` / `Unit` / `N/A` (Suitable automation type)
> - **Tags:** `@Smoke`, `@Regression`, `@CriticalPath`, `@Security`, `@Boundary`

## Test Data rules (applies to both modes)

```
❌ Incorrect: "Enter valid code"
✅ Correct: "Enter code: KH-2026-0012"

❌ Incorrect: "Enter a valid email"
✅ Correct: "Enter email: test_khachhang_01@domain.com"

❌ Incorrect: "Enter a value beyond the limit"
✅ Correct: "Enter 256 characters in the Name field (max: 255)"
```

## Field-Level Validation Checklist table (15 Field Types)

When the form/UI has input fields, agent **MANDATORY** must list each field and generate separate validation TCs by type:

| Field Type | Validation needs testing |
|---|---|
| **Text (Name, Address...)** | Required/Optional · Min/Max length · Whitespace-only · Special characters (`<>&"'`) · XSS injection (`<script>alert(1)</script>`) · SQL injection (`' OR 1=1--`) · Unicode/Emoji · Leading/trailing spaces |
| **Email** | Valid format (`user@domain.com`) · Missing `@` · Missing domain · Invalid domain · Multiple `@` · Special character before `@` · Max length · Case sensitivity · Email already exists (if unique) |
| **Phone** | Index · Valid prefix (e.g. `+84`, `0`) · Min/Max length · Mixed letters · Marks `-`, `.`, spaces · Invalid area code |
| **Date / DateTime** | Correct format (dd/MM/yyyy, ISO...) · Date does not exist (`31/02`, `30/02`) · Leap year (`29/02/2024`) · Past / future · Min/max date · Timezone |
| **Number / Currency** | Min/Max value · Negative numbers · Zeros · Decimals · Non-numeric characters · Overflow · Leading zeros · Currency format |
| **Dropdown / Select** | Default value · All valid options · Option disabled · Change selection · Required validation |
| **Checkbox / Radio** | Default state · Check/Uncheck · Required validation · Radio group (select only 1) |
| **File Upload** | Valid/invalid file type · Max size · Empty file (0 KB) · File name with special characters · Multiple files · Drag and drop vs select button |
| **Password** | Min/Max length · Special characters · Upper/lowercase letters · Numbers · Copy-paste blocked? · Show/hide password · Confirm password |
| **Textarea** | Max length · Line breaks · HTML tags · Resize · Character counter |
| **OTP / MFA Code** | Auto-focus the next cell · Paste the OTP string · Timeout expires · Exceed the number of incorrect entries (retry limit/lockout) · Re-send OTP rate limit |
| **Date Range / Time Picker** | End date < Start date · Time conflict · Date range limit (eg: max 30 days) · Past/Future restriction |
| **Rich Text Editor (WYSIWYG)** | Sanitize dangerous HTML tags (`<script>`, `<iframe>`) · Paste text with format/image · Character counter calculated based on raw text vs HTML markup |
| **Multi-Select / Tag Input** | Limit the number of tags · Duplicate tags · Delete tags with Backspace/X button · Tags with special characters |
| **Range Slider / Stepper** | Min/max limit · Step increment violation · Direct hand input vs. dragging slider |

## In-depth Scenarios & Non-Functional Checklist (Advanced application)

Agent must integrate more advanced test scenarios when analyzing modules:

1. **Race Condition & Double Submit:**
   - Double click the Save/Submit button consecutively (prevents creating 2 duplicate records)
   - Concurrent editing: 2 tabs/users edit 1 record at the same time
2. **Session & Network Resilience:**
   - Session timeout / Token expires midway while filling out the form
   - Network interruption (loss of network when submitting payload, slow 3G timeout, retry logic)
3. **Localization & UTF-8 / Emoji:**
   - Enter Vietnamese with full diacritics (`Vietnamese has complex diacritics UUÁ...`)
   - Enter emoji (`😀🎉🚀`) and multilingual characters (RTL, Chinese, Japanese, Arabic)
4. **Keyboard Accessibility (A11y):**
   - Navigate with `Tab` keys in logical order, activate with `Enter`/`Space`
   - Displays the focus state border clearly
5. **HTTP Status Codes (For API Test Cases):**
   - Asserts all standard status codes: `200/201 Success`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `422 Unprocessable Entity`, `429 Rate Limit`, `500/503 Server Error`.

---

## 🛡️ AI Self-Quality Gate (Self-Quality Inspection Process)

Before exporting the final results to the user, Agent **MANDATORY** self-checks through 5 criteria:
- [ ] **1. Unique TC ID:** Make sure there are no duplicate TC ID codes and project rules (`PROJECT_MODULE_TC_001`).
- [ ] **2. 1-to-1 Step-Expected Matching:** Steps `Test Steps` (numbered 1,2,3) match 1-1 with `Expected Result` (numbered 1,2,3).
- [ ] **3. Concrete Test Data:** 100% of test data contains specific values, no more vague words ("valid", "correct data").
- [ ] **4. Field Validation Coverage:** Every input field on the UI has at least 1 Positive TC and 2+ Negative/Boundary TCs.
- [ ] **5. Automation Metadata Ready:** 100% test cases fully installed `Automatable`, `Auto Type`, and `@Tag`.

> **Principle:** Each field has its own characteristics → its own validation. Agent MUST analyze each field before generating TCs, cannot use the same validation set for all fields.

## Anti-Patterns (Mode QUICK)

- ❌ Generate generic test data / placeholder
- ❌ Only has Happy Path, lacks Negative/Boundary
- ❌ Ignore validation rules in requirements
- ❌ Ambiguous Test Steps ("enter data" → must clearly state what and where to enter)
- ❌ Combine validation of multiple fields into 1 test case → each field must have its own validation TC
- ❌ Use the same validation set for all fields (each field type has its own checklist)
- ❌ Skip security validation (XSS, SQL injection) for text fields

---

# Mode 2: FULL RBT — AI-RBT Process 6 Steps

## Purpose

Methodical, sequential process for complex modules. Includes Ambiguity analysis, system decomposition, Traceability Matrix, Risk Level assessment, and detailed test case generation.

> ⚠️ **IMPORTANT:** This process **MANDATORY runs sequentially** step by step. DO NOT combine multiple steps at once. Each step must be completed and confirmed by the user before moving on to the next step.

> [!NOTE]
> **2 separate usage threads:**
> - **Codex skill thread:** Follow the general instructions below. There is no need to read `prompt.txt`.
> - **Copy-Paste Stream:** QA team copies sequentially from `plans/manual/01_context_and_roleplay/prompt.txt` to `plans/manual/06_template_mapping/prompt.txt` into AI chat, step by step.

### Step 1: Context & Role-play (Initialize context)

**Purpose:** Set up the Senior QA Engineer role and load the project context.

**Agent must:**
1. Require user to provide:
   - Project/feature name
   - Current system description
   - MVP testing goals
   - Requirement documents (Requirements, User Stories, Figma link, PDF...)
2. Read the document carefully and confirm you understand the context
3. Summary of testing scope
4. **Wait for user confirmation** before going to Step 2

**Output:** Confirm understanding of context + summary of testing scope.

---

### Step 2: Analysis & QnA (Requirements analysis)

**Purpose:** Analyze documents to detect blurriness, omissions, and contradictions.

**Agent must:**
1. Identify flows:
   - Happy Path (main thread)
   - Alternate Paths (branch thread)
   - Exception Paths (exceptional thread)
2. Detect Ambiguities:
   - Missing requirements (not specifying textbox length, timeout, loss of connection behavior...)
   - Conflicting requirements
   - Unclear requirements
3. Ask Q&A questions with sequential numbers (Q1, Q2...) for the user/PO/BA to answer, each question with context and assumption if not answered
4. **STOP — Wait for user to answer** questions before continuing

**Output:** Stream list + Ambiguities + Q&A.

> [!IMPORTANT]
> **This is the most important bottleneck.** If the agent skips this step and guesses the logic, the test cases will be seriously wrong. The agent MUST stop and wait for the user to respond.

---

### Step 3: Decomposition

**Purpose:** Divide complex features into small, easy-to-manage Modules / Sub-modules.

**Agent must:**
1. Decompose in 1 of 2 ways:
   - **According to UI:** Header, Data Table, Form popup, Sidebar...
   - **By flow:** Create new flow, Edit flow, Delete flow...
2. Briefly describe the function of each Module
3. Indicate Dependencies between Modules

**Output:** List of Modules/Sub-modules + Dependencies.

---

### Step 4: Traceability (Ensure coverage)

**Purpose:** Set up a traceability matrix to ensure 100% of requirements are covered in test scenarios.

**Agent must be:**
1. Map each Module/Rule with Requirement code (REQ-01, REQ-02...)
2. Cross-check if there are any missing requirements in the breakdown list (Gap Analysis)
3. List High-Level Test Scenarios for each Module, focus:
   - Security / decentralization
   - UI Validation
   - Business Logic
   - Data Integrity
   - Error Handling
4. **Waiting for user review** list of scenarios before generating detailed test cases

**Output:** Traceability Matrix + High-Level Test Scenarios.

> [!WARNING]
> **Human Checkpoint:** User needs to review the list of scenarios to add special cases that AI may miss. This is the human risk assessment step.

---

### Step 5: RBT & TC Generation (Generate detailed Test Cases)

**Purpose:** Generate detailed test cases according to the Risk-Based Testing strategy.

**Agent must:**
1. Assess Risk Level for each Module:
   - **High Risk:** Test thoroughly, many cases (important operations, money related, security)
   - **Medium Risk:** Moderate test
   - **Low Risk:** Basic test, happy path
2. Generate test cases with full fields:
   - Module / Sub-module
   - Test Case Title
   - Pre-conditions
   - Test Steps (numbered)
   - Expected Results (numbered accordingly)
   - Test Data (**must be specific**, do not use generic placeholders)
   - Priority
3. Diverse coverage:
   - Happy Path
   - Negative Path (boundary value, exceeding characters)
   - Edge Cases (timeout, lost connection...)
4. **Validation specific to each field (Field-Level Validation):**
   - List **all input fields** on the form/UI under test
   - Generate validation TCs **separately for each field** according to its own characteristics
   - Reference **Field-Level Validation table** in the Mode QUICK section to select the appropriate validation
   - **DO NOT** combines validation of multiple fields into 1 TC
5. Apply **test case design technique** appropriately:
   - **Equivalence Partitioning:** Divide input into equivalent groups, test representative of each group
   - **Boundary Value Analysis (BVA):** Test value at boundary (min, min+1, max-1, max)
   - **Decision Table:** List condition → result combination (for multi-condition logic)
   - **State Transition:** State transition test valid + invalid state (for workflow)
6. If the scenarios are too many → generate each Module one by one, ask the user to continue

**Output:** List of detailed Test Cases with Risk Level.

---

### Step 6: Template Mapping (Standardize Format & Metadata)

**Purpose:** Pack test cases into standard Markdown tables with full metadata for Automation, ready to copy to Excel/Jira or sync to Google Sheets.

**Agent must:**
1. Standardize all test cases into Markdown table:

```markdown
| TC ID | Module | Risk Level | Test Title | Pre-Condition | Test Steps | Expected Result | Priority | Test Data | Automatable | Auto Type | Tags |
```

2. Table rules:
   - TC ID in uniform format (for example: `CRM_CUST_TC_001`)
   - Test Steps and Expected Result numbering, using `<br>` newline in cell
   - Append full metadata `Automatable` (`Yes`/`No`/`Partial`), `Auto Type` (`UI`/`API`/`Unit`/`N/A`), and `@Tags` (`@Smoke`, `@Regression`, `@CriticalPath`...)
   - **ABSOLUTELY do not omit** any test cases generated in Step 5
   - If too long → divide into Part 1, Part 2... and ask the user to continue
3. **Run Self-Quality Gate:** Verify 5 quality criteria before exporting Artifact (`test_cases_<module>.md`).

**Output:** Complete Markdown Test Cases table with Metadata Automation.

---

## Anti-Patterns (STRICTLY PROHIBITED — applies to both modes)

- ❌ Combine multiple steps to run at once in FULL RBT (MUST be sequential)
- ❌ Self-guess business logic without asking the user (Step 2 - FULL RBT)
- ❌ Skip the Ambiguity analysis step (FULL RBT)
- ❌ Generate generic test data / placeholder
- ❌ Shorten or omit test cases when mapping to table
- ❌ Generate all test cases at once for a large system (must be divided into modules)
- ❌ Only has Happy Path, lacks Negative/Boundary cases (QUICK)
- ❌ Test Steps are vague, do not specify input data
- ❌ Incorporate validation of many fields into 1 test case → each field must have its own validation TC
- ❌ Use the same validation set for all fields (Email ≠ Phone ≠ Date ≠ Text)
- ❌ Ignore security validation (XSS, SQL injection) for text/textarea fields
- ❌ Do not list fields before generating validation TCs

---

## Prompt Templates

Template prompts The sample for the FULL RBT process is located at:

```
plans/manual/
├── 01_context_and_roleplay/prompt.txt
├── 02_analysis_and_qna/prompt.txt
├── 03_decomposition/prompt.txt
├── 04_traceability/prompt.txt
├── 05_rbt_and_tc_generation/prompt.txt
└── 06_template_mapping/prompt.txt
```

The agent needs to read the corresponding prompt template **before** executes each step (FULL RBT mode).

QUICK Mode does not require reading prompt templates — the agent applies EP/BVA/Decision Table techniques directly.

---

## Output Format

### Mode QUICK

| Output | Description |
|--------|--------|
| TC Markdown table | Full Test Cases, ready to copy to Excel/Jira |

### Mode FULL RBT

| Step | Output |
|------|--------|
| 1 | Confirm context |
| 2 | Stream + Ambiguities + Q&A |
| 3 | Module Decomposition + Dependencies |
| 4 | Traceability Matrix + High-Level Scenarios |
| 5 | Detailed Test Cases (Risk Level + Test Data) |
| 6 | Standard Markdown table (Jira/Excel ready) |

All output must be in **English**, format **Markdown**, use **Artifact** if the content is long.
