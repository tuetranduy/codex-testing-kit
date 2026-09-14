---
name: generate-requirements-from-website
description: Generate Requirements content from a provided website module
---

# Workflow: Generate Requirements from Website Module

> **REQUIRED (MANDATORY SKILL):** You MUST load and carefully read the content of the skill **`$requirements-analyzer`** (at `.agents/skills/requirements-analyzer/SKILL.md`) to know the standard format of the Requirements document before starting to perform this task.

This workflow helps you analyze a provided module or website and generate detailed, accurate Requirements documents for testing or development.

## Steps:

1. **Information Gathering:**
   - Carefully read the instructions from skill **`$requirements-analyzer`** to grasp the output standards.
   - Gets the website's URL, module name, or description/image provided by the user.
   - If necessary, ask the user about login information or special statuses that need attention.

2. **System Survey (Recon & Investigation):**
   - Use web browsing tools (Browser tools/MCP) or `read_url_content` to access the required website module.
   - Carefully inspect HTML structure, DOM, input forms, interactive buttons (buttons, links), and error messages (validation messages).
   - *Note: Do not guess information fields yourself if you cannot see them on the actual interface.*

3. **Analyze UI & Interactions:**
   - Analyze User Flows.
   - Record static and dynamic data fields (Example: TextBox, Dropdown, Checkbox).
   - Record business rules displayed in the interface (Business Rules) such as: mandatory fields (mandatory fields), valid formats (email, phone number), or character limits.

4. **Compile Draft Requirements document:**
   - Based on collected data, create a descriptive document including:
     * **Overview:** Purpose of module/page.
     * **Functional Requirements:** List of features that users can perform (eg: Login, Add new, Delete...).
     * **Field Specifications:** Detailed table of each UI element (Field name, Type, Required/No, Data binding).
     * **Process Flows (Business/User Flows):** Steps to complete a main function.
     * **Non-functional Requirements (If observable):** Compatibility, static performance.

5. **Presentation and Delivery (Review & Delivery):**
   - Format documents with clear Markdown.
   - Present all content in **English** with clear, professional and easy-to-understand markings.
   - Use the Artifact feature if the document is long for users to conveniently store or export files.
