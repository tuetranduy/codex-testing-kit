# Step 3: System Decomposition (Decomposition Strategy)


---

## Purpose

Guide AI to break down a complex system / feature into many easy-to-manage **Module** or **Sub-module** . Avoid the situation where AI is "overwhelmed" with information → writing flawed test cases.

## How to use

1. Make sure the questions in Step 2 have been fully answered.
2. Send file `prompt.txt` to AI.
3. AI will return:
   - List of **Modules / Sub-modules** with function description
   - **Dependencies** (dependency relationships between modules)
4. Quickly review the results → go to Step 4.

## Decomposition strategy

There are 3 ways to decompose, depending on the project:

| How | Suitable when | Example |
|------|-------------|-------|
| **According to UI** | The page has many clear sections | Header, Sidebar, Data Table, Form Popup |
| **By thread** | Features many CRUD operations | Flow Create, Flow Edit, Flow Delete |
| **By object** | The system has many entities | User Management, Product Management, Order Management |

Customize the `[Hint]` section in prompt.txt so that the AI ​​decomposes in the most appropriate way.
