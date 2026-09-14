# 📋 Quick Guide: Using AI-RBT 6 Steps

## 🔀 Choose Stream Use

Yes **2 separate** streams, depending on the AI tool you are using:

### Stream 1: Antigravity (Slash Command) — Automatically

```
Type: $generate-manual-testcases-rbt + paste requirements
→ AI automatically runs 6 steps according to skill, stops at checkpoint waiting for you
→ NO need to copy-paste prompt templates
```

**Advantages:** Fast, automatic, agent remembers context throughout.
**Disadvantages:** Instructions are at a general level (not as detailed as prompt templates).

### Flow 2: Copy-Paste Prompt — Manual (ChatGPT / Claude / Any AI)

```
Copy prompt Step 1 → paste into chat → AI processes
→ Copy prompt Step 2 → paste → AI processes
→ ... repeat to Step 6
```

**Advantages:** Prompt is more detailed, has specific examples, and deeper suggestions.
**Disadvantages:** Must copy-paste manually 6 times.

---

## Flow 1: Antigravity — Quick Prompt

```
$generate-manual-testcases-rbt

Project: [Project name]
Feature: [Feature name]
Goal: [Short description]

[Paste requirements/user stories here]
```

When the AI stops at the checkpoint, just answer the question or type:
```
Next Continue to Step [X]
```

---

## Flow 2: Copy-Paste — Step-by-step guide

| Step | Name | Prompt file | Wait User? |
|------|-----|-------------|-----------|
| **1** | Context & Role-play | Copy `plans/manual/01_context_and_roleplay/prompt.txt` + fill in `[...]` | ✅ Waiting for confirmation |
| **2** | Analysis & QnA | Copy `plans/manual/02_analysis_and_qna/prompt.txt` | ✅ **Waiting for reply Q&A** |
| **3** | Decomposition | Copy `plans/manual/03_decomposition/prompt.txt` | Review nhanh |
| **4** | Traceability | Copy `plans/manual/04_traceability/prompt.txt` | ✅ **Waiting for review scenarios** |
| **5** | RBT & TC Generation | Copy `plans/manual/05_rbt_and_tc_generation/prompt.txt` | Review results |
| **6** | Template Mapping | Copy `plans/manual/06_template_mapping/prompt.txt` | Copy table → Excel |

### Flow diagram:

```
[Step 1] Copy prompt + paste requirements document
    ↓ AI confirms understanding → User confirms OK
[Step 2] Copy analysis prompt
    ↓ AI asks questions → ⏸️ User answers each question
[Step 3] Copy decomposition prompt
    ↓ AI generates Module list → User quick review
[Step 4] Copy traceability prompt
    ↓ AI generates scenarios → ⏸️ User reviews + adds
[Step 5] Copy prompt generates TC
    ↓ AI generates detailed test cases → User review
[Step 6] Copy standardized prompt
    ↓ AI generates Markdown table → Copy to Excel/Jira ✅
```

---

## Optimal Tips

1. **Step 2 is the most important** — Don't rush, answer each question AI asks carefully
2. **Dividing modules when there are many** — In Step 5, if there are >5 modules, ask AI to generate each module
3. **Review before format** — In Step 5, review test cases before going to Step 6
4. **Use with conversation** — Run all 6 steps in **with 1 conversation** so AI keeps context
5. **More detailed Copy-Paste Flow** — If you need the highest quality, use Stream 2 (including while using Antigravity)
