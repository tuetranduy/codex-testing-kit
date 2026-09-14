# Codex Testing Kit 🚀

👋 Welcome to **Codex Testing Kit** — the software testing toolkit for **OpenAI Codex**!

This is a Kit built and developed by **Anh Tester**, for the **Vietnamese tester community**. The repository provides built-in working rules (Rules), reusable skills (Skills), in-depth processes (Plans) and sample prompts so that Codex effectively supports both **Manual Testing** and **Automation Testing**.

The Kit covers the testing process from analyzing requirements, designing test cases, generating test data, building frameworks, writing automation scripts, testing APIs, handling flaky tests to integrating Jira/Xray.

---

## 🌟 Outstanding Features

- **🔁 End-to-End AI Process:** Analyze Requirements → design Test Cases → generate Test Data → write Automation Scripts → run tests → analyze and fix errors.
- **📋 Manual & Automation Testing:** Supports AI-RBT, test plan, traceability, Playwright, Selenium, Appium and API testing.
- **🧠 26 Codex Special skills:** Codex self-select skills as required or users can call directly using the syntax `$skill-name`.
- **🧭 Consistent QA Rules:** Apply POM, locator strategy, smart waits, deterministic data and delivery checklist.
- **🌐 Explore real UI:** Supports DOM inspection, generates stable locators and limits selector guessing.
- **🛠️ Self-fix Workflow:** Run tests, read errors, fix code and retest with appropriate test/lint/compile commands.
- **🇻🇳 Communicate in English:** Instructions and reports are optimized for English-speaking testers.

---

## 📂 Main Directory Structure

```text
codex-testing-kit/
├── .agents/
│   ├── rules/              # 7 sets of QA and automation rules
│   └── skills/             # 26 Codex skills/workflows
├── plans/
│   ├── manual/             # Process Manual Testing AI-RBT 6 steps
│   ├── automation/         # Automation Testing 6-step process
│   └── cross-module/       # Cross-module and combination matrix
├── prompt_templates/       # Quick sample prompt
├── AGENTS.md               # Repository-level instructions for Codex
└── README.md
```

### `AGENTS.md` — General Instructions for Codex

Codex reads `AGENTS.md` itself before working in the repository. This file specifies:

- When to use repository skills in `.agents/skills`.
- Which rules need to be read for Playwright, Selenium, Appium, API, locator and test data.
- Compatibility method with old tool names remaining in migrated documents.
- Communication conventions, preserving Git state, and how to verify automation code.

If the project has `AGENTS.md` or `AGENTS.override.md` in subfolders, the index closer to the working directory will have higher priority.

### `.agents/skills/` — Codex Skills And Workflows

Each skill is a folder containing `SKILL.md` with `name`, `description`, implementation instructions and related resources. Codex can activate skills in two ways:

1. **Direct call:** Type `$` and select skill, or write `$skill-name` in the prompt.
2. **Automatically:** Codex selects skill when the request matches the `description` section.

Some main workflows:

| Skills | Purpose |
|-------|----------|
| `$generate-requirements-from-website` | Analyze website and generate Requirements |
| `$analyze-requirement-document` | Analyze Jira tickets, user stories or requirements documents |
| `$generate-testcases-from-requirements` | Generate test cases quickly — QUICK mode |
| `$generate-manual-testcases-rbt` | Generate test cases according to AI-RBT fully |
| `$generate-application-test-plan` | Explore applications and create test plans |
| `$generate-automation-framework` | Scaffold framework Playwright, Selenium or Appium |
| `$generate-automation-from-testcases` | Convert manual test cases into automation scripts |
| `$generate-automation-from-ui-flow` | Generate automation from UI flow and actual DOM |
| `$generate-api-tests-from-swagger` | Generate API tests from Swagger/OpenAPI |
| `$generate-locator` | Generate stable locator for UI element |
| `$generate-test-data` | Generate structured and traceable test data |
| `$analyze-flaky-tests` | Analyze or fix flaky tests |
| `$generate-cross-module-test-plan` | Generate map module and combination matrix |
| `$generate-combinatorial-test-data` | Generate data for cross-module matrix |
| `$fetch-jira-requirements` | Get Requirements/User Stories from Jira |
| `$import-test-results-xray` | Push automation results to Xray |

In addition to the above workflows, the repository also has foundational skills such as `$qa-automation-engineer`, `$rbt-manual-testing`, `$requirements-analyzer`, `$framework-architect`, `$ui-debug-agent`, `$smart-locator-agent`, `$locator-healer-agent`, `$test-data-generator`, `$flaky-test-analyzer` and `$jira-integration`.

### `.agents/rules/` — Mandatory Rules

| File | Scope |
|------|---------|
| `automation_rules.md` | Automation conventions, POM, naming and test data |
| `api_rules.md` | API Automation Testing Rules and OWASP Security Checklist |
| `locator_strategy.md` | Stable locator priority order |
| `playwright_rules.md` | Separate rules for Playwright |
| `selenium_rules.md` | Separate rules for Selenium |
| `appium_rules.md` | Separate rules for Appium |
| `delivery_checklist.md` | Checklist to verify before handover |

These rules are not slash commands. `AGENTS.md` and each skill will instruct Codex to read the correct rules needed for the current task.

---

## 🗺️ `plans/` — In-Depth Process

Use `plans/` when tasks are complex and need to be performed sequentially within the same conversation.

| Plan | Description | Quick Start |
|------|-------|---------------|
| `plans/manual/` | Generate Manual Test Cases according to the 6-step **AI-RBT process** | [`plans/manual/QUICK_START.md`](plans/manual/QUICK_START.md) |
| `plans/automation/` | Generate Automation Scripts according to the context → review | process [`plans/automation/QUICK_START.md`](plans/automation/QUICK_START.md) |
| `plans/cross-module/` | Analyze multiple modules and generate Pairwise/Cartesian matrices | [`plans/cross-module/QUICK_START.md`](plans/cross-module/QUICK_START.md) |

**How to use:** Open the appropriate file `QUICK_START.md`, provide input and execute checkpoints sequentially. With Codex, priority is given to calling the corresponding skill with `$kebab-case`.

---

## 📝 `prompt_templates/` — Quick Sample Prompt

Used for single tasks: open prompt → change content in `[...]` → paste into Codex → send.

| # | Prompt | Codex skill |
|---|--------|-------------|
| 01 | `prompt_01_generate_requirements.txt` | `$generate-requirements-from-website` |
| 02 | `prompt_02_generate_test_cases.txt` | `$generate-testcases-from-requirements` |
| 03 | `prompt_03_create_framework_playwright.txt` | `$generate-automation-framework` |
| 03 | `prompt_03_create_framework_selenium.txt` | `$generate-automation-framework` |
| 04 | `prompt_04_generate_script_playwright.txt` | `$generate-automation-from-testcases` |
| 04 | `prompt_04_generate_script_selenium.txt` | `$generate-automation-from-testcases` |
| 05 | `prompt_05_convert_manual_to_automation.txt` | `$generate-automation-from-testcases` |
| 07 | `prompt_07_generate_test_data.txt` | `$generate-test-data` |
| 08 | `prompt_08_analyze_flaky_tests.txt` | `$analyze-flaky-tests` |
| 09 | `prompt_09_generate_api_tests.txt` | `$generate-api-tests-from-swagger` |

> Prompts already use the syntax Codex `$kebab-case`. Please keep the skill call line at the beginning of the file when copying the prompt into Codex.

---

## ✳️ Instructions for Use with Codex

### Method 1: Codex App

1. Clone this repository or copy `.agents/`, `AGENTS.md`, `plans/` and `prompt_templates/` to the root directory of the required project test. test.
2. Open **Codex App** and select the project folder.
3. Create thread in **Local**mode.
4. Call the skill directly in the prompt, for example:

   ```text
   $generate-manual-testcases-rbt

   Generate test cases for the requirement in the file requirements/login.md.
   ```

Codex will read `AGENTS.md`, download the related `SKILL.md` and execute the workflow.

### Method 2: Codex CLI

1. Open terminal in the project directory that contains `.agents/` and `AGENTS.md`.
2. Launch Codex:

   ```bash
   codex
   ```

3. Type `$` to select a skill or use `/skills` to view the list of skills.
4. Send request with required skills:

   ```text
   $generate-automation-from-testcases

   Convert test cases in testcases/login.md to Playwright TypeScript.
   ```

### Method 3: Codex IDE Extension

1. Install Codex extension for VS Code or supported IDE.
2. Open the project that contains `.agents/` and `AGENTS.md`.
3. Log in with account ChatGPT or OpenAI API key.
4. Open the Codex panel and call the skill using `$skill-name` as in the Codex App/CLI.

### Method 4: Let Codex Choose Skill

You don't have to remember the skill name. You can describe the goal in natural language:

```text
Analyze this Swagger file, generate API test cases and automation scripts using Playwright API.
```

Codex will compare the skills' requirements with `description` to choose the appropriate workflow. When you need precise control over the workflow, you should call the skill directly with `$skill-name`.

---

## 🔄 Mapping From Old Syntax To Codex

| Ingredients | Old syntax | Codex |
|------------|------------|-------|
| Repository instructions | `GEMINI.md` or `CLAUDE.md` | `AGENTS.md` |
| Workflow | `.agent/workflows/*.md` or `.claude/commands/*.md` | `.agents/skills/<skill-name>/SKILL.md` |
| QA Rules | `.agent/rules/` | `.agents/rules/` |
| Call workflow | `/generate_automation_from_testcases` | `$generate-automation-from-testcases` |
| Naming | `snake_case` | `kebab-case` |

Full mapping example:

```text
/generate_manual_testcases_rbt
→ $generate-manual-testcases-rbt
→ .agents/skills/generate-manual-testcases-rbt/SKILL.md
```

Codex does not need a separate `commands/` folder for this Kit's workflows; Each workflow is packaged directly as a skill repository.

---

## ✅ Suggested Workflow

### Manual Testing

```text
$generate-requirements-from-website
→ $generate-manual-testcases-rbt
→ $generate-test-data
```

### Automation Testing

```text
$generate-automation-framework
→ $generate-automation-from-testcases
→ $analyze-flaky-tests (when needed)
```

### Cross-Module Testing

```text
$generate-cross-module-test-plan
→ $generate-combinatorial-test-data
→ $generate-manual-testcases-rbt
→ $generate-automation-from-testcases
```

### Jira/Xray

```text
$fetch-jira-requirements
→ implement appropriate testing workflow
→ $import-test-results-xray
```

---

## 📚 Official Document Codex

- [Agent Skills](https://developers.openai.com/codex/skills)
- [Custom instructions with AGENTS.md](https://developers.openai.com/codex/guides/agents-md)
- [Codex App](https://developers.openai.com/codex/app)
- [Codex CLI](https://developers.openai.com/codex/cli)
- [Codex IDE Extension](https://developers.openai.com/codex/ide)

---

## 🤝 Support & Contribute

- If you have difficulty or want to contribute, create **Issue** or **Pull Request**.
- Join the **Anh Tester** community to discuss Manual Testing and Automation Testing:
  - 📘 **Fanpage Facebook:** [Anh Tester](https://www.facebook.com/anhtester)
  - 👥 **Group Facebook Automation:** [Community Automation Testing](https://www.facebook.com/groups/automationtest)
  - 👥 **Group Facebook Manual:** [Manual Testing Community](https://www.facebook.com/groups/manualtest)
  - ✈️ **Telegram Automation:** [Automation Testing Community](https://t.me/+kSUGJ3pVvxkyZWU1)
  - ✈️ **Telegram Manual:** [Manual Testing Community](https://t.me/+8eChRz7OVqliZWRl)

---

## 📄 License

Distributed project under the open source license **[MIT License](LICENSE)**.

---

**Anh Tester Automation Testing 🎯**

[https://anhtester.com](https://anhtester.com)
