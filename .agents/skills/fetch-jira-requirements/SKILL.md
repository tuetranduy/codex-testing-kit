---
name: fetch-jira-requirements
description: Get Requirements / User Stories from Jira ticket and save as markdown file or JSON.
---

# Workflow: Fetch Jira Requirements

> **REQUIRED (MANDATORY SKILL):** You MUST load and carefully read the content of the skill **`$jira-integration`** (at `.agents/skills/jira-integration/SKILL.md`) to know how to use the scripts before starting.

This workflow helps take requirements, user stories, or issues from Jira and convert them into documents for test automation.

## Steps:

1. **Check prerequisites:**
   - Read skill `$jira-integration` to understand the script structure.
   - Check file `.env` exists and is configured correctly.
   - Check installed dependencies (`scripts/integrations/node_modules/`).
   - If not installed, run: `cd scripts/integrations && npm install`

2. **Determine the information to get:**
   - Ask the user to provide information:
     - **Issue specific key** (eg: `PROJ-123`) → use `--issue`
     - **Project key + Issue type** (eg: `PROJ`, `Story`) → use `--project --type`
     - **JQL custom query** → use `--jql`
     - **Epic key** (get children) → use `--epic`
   - Determine output format: `json` (default) or `md` (markdown requirement)

3. **Execute script:**
   - Run the appropriate command:
   ```bash
   # Get a specific issue
   node scripts/integrations/jira/jira_fetcher.js --issue <ISSUE_KEY>

   # Get issues by project
   node scripts/integrations/jira/jira_fetcher.js --project <PROJECT_KEY> --type <TYPE> --max <N>

   # Search by JQL
   node scripts/integrations/jira/jira_fetcher.js --jql "<JQL_QUERY>"

   # Export Markdown
   node scripts/integrations/jira/jira_fetcher.js --issue <KEY> --format md --output ./requirements/jira
   ```

4. **Process results:**
   - Check the output file created in `requirements/jira/` (or specified `--output`).
   - If format `json`: Read and display issue summary for user.
   - If format `md`: Display markdown requirement content for user review.
   - If you encounter an error: Read the log, analyze the cause according to the Troubleshooting table in the skill.

5. **Handling common errors:**
   - **HTTP 401**: Wrong token → instruct the user to check `JIRA_API_TOKEN` or `JIRA_PAT`
   - **HTTP 404**: Issue does not exist or `JIRA_BASE_URL` is wrong
   - **File .env not found**: Instructions for users to copy `.env.example` → `.env`
   - **Module not found**: Run `npm install` in `scripts/integrations/`

6. **Delivery:**
   - Present results in English.
   - If the user requests to convert it into a requirement document, use skill `$requirements-analyzer` to reformat.
   - Save the output file to the appropriate directory (`requirements/jira/`).
