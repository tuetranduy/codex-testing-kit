# Step 1: Initialize context (Context & Role-play)

**Workflow:** `$generate-automation-from-testcases`
**Skill:** `$qa-automation-engineer`

---

## Purpose

Configure the AI ​​role **Senior Automation Engineer** and load the technical context. This step helps AI know exactly:
- Which framework (Playwright / Selenium / Appium)
- Which language (TypeScript / Java)
- What is the project architecture
- Code principles must comply with

## How to use

1. Open file `prompt.txt`.
2. Replace parts in `[...]`:
   - **Tech Stack:** Choose framework, language, build tool
   - **Goal:** System/feature to automate
   - **Context:** Web architecture, frontend technology, element specifics
   - **Architecture:** Copy from `project_architecture/README.md` or existing project description
3. Send to AI and wait for confirmation → go to Step 2.

## Note

- Choose the right framework from the beginning — AI will generate code according to that framework syntax throughout.
- If the project already exists, describe the existing structure so that AI will generate code in the correct folder.
- This step only needs to run **once** at the beginning of the conversation.
