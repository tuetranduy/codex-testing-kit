# Prompt Templates

Reusable prompt templates for common QA automation tasks. The agent can refer to it when it needs to format the output or when the user provides unclear requirements.

---

## 1. Test Case Generation

```
Analyze the following requirement and create test cases:

**Requirement:** [Description of requirement]

**Output format:**
| TC ID | Test Case Title | Precondition | Steps | Expected Result | Priority | Type |

**Requirement:**
- Includes positive, negative, boundary, edge cases
- Use English for descriptions
- Priority: High / Medium / Low
- Type: Positive / Negative / Boundary / Edge
```

---

## 2. Automation Script Generation

```
Convert the following test case into automation script:

**Test Case:** [TC content]
**Framework:** [Selenium Java / Playwright TypeScript]
**Pattern:** Page Object Model

**Output:**
1. Page Object class(es)
2. Test class
3. Test data (if needed)

**Rules:**
- Smart waits only (no hard sleep)
- Random test data with prefix + timestamp
- Explicit Assertions
```

---

## 3. API Test Generation

```
Generate API tests from Swagger specification:

**Swagger URL:** [URL]
**Endpoint(s):** [Endpoint to be tested]
**Framework:** REST Assured + TestNG

**Includes:**
- Happy path (200 OK)
- Validation errors (400)
- Authentication (401/403)
- Not found (404)
- Boundary values
- Schema validation
```

---

## 4. Locator Generation

```
Inspect element and generate stable locator:

**Element:** [Description of the element to look for]
**Page URL:** [URL]
**Tool:** [Selenium / Playwright]

**Output:**
- Primary locator
- Fallback locator
- Explain the reason for choosing locator
```

---

## 5. Flaky Test Analysis

```
Analysis of flaky test and proposed fix:

**Test file:** [Path to test]
**Trillion Evidence:** [Description of flaky behavior]

**Analysis:**
1. Root cause
2. Pattern detected (timing, data, environment, selector)
3. Proposed specific fix
4. Code fix
```

---

## 6. Test Data Generation

```
Generate test data for the module:

**Module:** [Module name]
**Fields:** [List of fields needing data]

**Includes:**
- Valid data (happy path)
- Invalid data (negative)
- Boundary values (min, max, empty, null)
- Special characters
- Format: JSON / CSV / Excel
```
