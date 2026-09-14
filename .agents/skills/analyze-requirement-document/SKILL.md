---
name: analyze-requirement-document
description: Analyze requirement document (Jira ticket, .doc, user story) — generate detailed analysis documents, NOT test cases.
---

> **REQUIRED (MANDATORY SKILL):** You MUST load and carefully read the content of the skill **`$requirements-analyzer`** (at `.agents/skills/requirements-analyzer/SKILL.md`) to understand how to analyze the standard requirements before starting.

# Workflow: Requirement Document Analysis

This workflow analyzes requirement documents (Jira tickets, .doc files, user stories, design mockups) and generates a detailed analysis document. **DOES NOT generate test cases** — only focuses on understanding, decomposing, and detecting risks/ambiguities in the requirements.

## When to use

- User provides Jira ticket (.doc) or requirement document and asks for "analysis"
- User wants to clearly understand the scope, acceptance criteria, and dependencies before writing tests
- User needs a list of ambiguities to clarify with PO/BA
- User says: "analyze requirements", "review requirements", "analyze this ticket"

## Input

Agent needs to collect from user:

| # | Input | Required | Description |
|---|---|---|---|
| 1 | **Requirement document** | ✅ | File .doc, .md, URL Jira, or text describing the request |
| 2 | **Mockup/Screenshot** | ⭕ Recommended | Current UI design image, wireframe, or screenshot |
| 3 | **Related tickets** | ⭕ Options | Dependencies or related tickets (dependencies) |
| 4 | **AdditionalContext** | ⭕ Options | Information about the current system, business domain |

> [!NOTE]
> If the user only provides a .doc file without a mockup, the agent still has to fully analyze it based on the document content. If there is a mockup/screenshot, the agent analyzes the UI in more detail.

## Steps to implement

### Step 1: Collect and read (Information Gathering)

1. **Read requirement document** provided by user (file .doc, .md, or URL)
   - If file .doc HTML format (export from Jira): parse HTML to extract
   - Identify: Ticket ID, Type, Priority, Status, Reporter, Assignee, Fix Version, Sprint, Labels
2. **Read mockup/screenshot** if any — analyze UI layout, components, fields
3. **Check related tickets** if present in the same folder or provided by the user grant
   - Read and summarize dependencies
4. **Confirm** has grasped the context → continue analyzing

### Step 2: Extract core information (Core Analysis)

1. **Ticket overview** — Metadata table (ID, Type, Priority, Status, Sprint, Assignee...)
2. **User Story** — Extract format "As a... I want... So that..."
3. **Scope of application (Scope)** — Clearly identify affected modules/pages/components
4. **Acceptance Criteria** — Decompose each AC into logical groups, including:
   - Detailed description of each AC
   - Comparison table (if there is a new column, new field, new rule)
   - Clearly distinguish between default and optional **select** (if applicable)

### Step 3: Analyze UI from Mockup (if available)

If user provides mockup/screenshot:

1. **Describe layout** — Breadcrumb, header, sidebar, main content, footer
2. **List components** — Tables, forms, modals, buttons, dropdowns, tabs
3. **Detail fields** — Field name, type (input/dropdown/date picker), label, placeholder
4. **So compare** mockup with document — detect inconsistency
5. **Snap observations** into carousel in artifact (if image available)

### Step 4: Analyze Dependencies

1. Identify related tickets/features (referenced in AC or comments)
2. Read and summarize the content of the dependency ticket
3. If there is a separate mockup for the dependency → analyze the UI in detail (fields, modals, interactions)
4. Synthesize **Business Rules** from all requirements + mockups
5. Clearly mark which rules from the main ticket vs sub ticket belongs to

### Step 5: Detect Ambiguities & Risks (Focus)

> [!IMPORTANT]
> This is the **highest value** part of the workflow — detecting what the requirement does NOT explicitly say.

**5.1. Ambiguities:**

For each ambiguity, write clearly:
- **MCode:** AMB-XX (numbered sequentially)
- **Question:** Clearly describe what is unclear
- **Risk:** Impact if not resolved
- **Level:** 🔴 High / 🟡 Medium / 🟢 Low

Ambiguity detection directions:
- Ambiguous keywords: "where applicable", "as needed", "similar to", "etc."
- Validation rules missing: min/max, format, required/optional
- Edge case behavior: network error, concurrent access, empty data
- Inconsistency between document and mockup (column names, format, layout)
- Threshold/config unknown (eg: how many days = "approaching deadline"?)
- Conflict between old and new requirements

**5.2. Testing Risks:**

For each risk, clearly state:
- **Code:** RISK-XX
- **Risk name**
- **Description**
- **Mitigation** (how to minimize)

### Step 6: Synthesis and presentation (Synthesis & Delivery)

1. **State matrix** (if there are state transitions) — state mapping table → behavior
2. **Checklist AC** — Summary of all ACs in checkbox form, grouped by function
3. **Testing Recommendations** — Suggested top 10 things to pay attention to when testing
4. **Export Artifact** — Save the entire analysis to file `.md`

## Output Structure (Template Artifact)

Agent MUST export the artifact according to the following structure:

```markdown
# 📋 Analysis Requirement: [TICKET-ID]
## [Ticket Title]

## 1. Ticket Overview
(Metadata table)

## 2. User Story
(As a... I want... So that...)

## 3. Scope of Application (Scope)
(List of affected modules/pages)

## 4. Acceptance Criteria — Detailed Analysis
### 4.1. [AC Group 1]
### 4.2. [AC Group 2]
### 4.N. [AC N Group]

## 5. Dependencies (Dependencies)
### 5.1. [Dependent Ticket]
#### 5.1.1. [UI details if mockup available]
#### 5.1.N. Summary of Business Rules

## 6. Mockup/Screenshot Analysis
### 6.1. [Mockup 1]
### 6.N. [Mockup N]

## 7. Ambiguities & Risks
### 7.1. Ambiguities
(Table: #, Question, Risk, Level)
### 7.2. Testing Risks
(Table: #, Risk, Description, Mitigation)

## 8. State Matrix (if applicable)
(Table state → behavior)

## 9. Summary of Acceptance Criteria (Checklist)
(Checkbox grouped by function)

## 10. Recommendations for Testing
(Suggested list, NOT test cases)
```

## Important rules

- ❌ **Does NOT generate test cases** — this workflow only analyzes, does not create TCs
- ❌ **Does NOT guess** business logic if document does not state clearly → include Ambiguities
- ❌ **DO NOT ignore comments** in Jira ticket — comments often contain additional important information
- ✅ **MUST read related tickets** if referenced in AC
- ✅ **MUST analyze mockup** in detail if provided (fields, layout, interactions)
- ✅ **MUST clearly state inconsistency** between document and mockup
- ✅ **MUST write in English**, Markdown format, export Artifact
- ✅ **MUST copy image** into artifacts folder if needed embed in artifact

## Relationship with other workflows

| After completing the analysis | Next Workflow |
|---|---|
| Need to generate test cases quickly | `$generate-testcases-from-requirements` |
| Need to create test cases methodically (6-step RBT) | `$generate-manual-testcases-rbt` |
| Need to generate automation scripts | `$generate-automation-from-testcases` |
| Need cross-module analysis | `$generate-cross-module-test-plan` |
