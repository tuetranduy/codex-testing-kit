# API Testing Rules

> Applies to all API Automation tests in the project (REST Assured - Java, Playwright API - TypeScript, Requests - Python, Supertest - JavaScript/TypeScript).

---

## 1. API Framework Architecture

- Clear separation of layers of responsibility:
  - **API Client / Service Layer:** Contains logic for initiating HTTP Request (URL, Headers, Params, Auth) and sending. DOES NOT contain assertions.
  - **Model / DTO Layer:** Defines the Request / Response Data Transfer Objects classes (POJO, Pydantic, TypeScript Interface).
  - **Test Layer:** Contains test scripts, calls API Client, and performs Assertions.
  - **Test Data / Utility Layer:** Function to generate random data, read config, parse JSON Schema.
- Apply **API Object Pattern** or **Builder Pattern** when building complex Request Payloads.

---

## 2. Assertions Standard

Each API Test Case **MANDATORY** must perform the following checks:

1. **HTTP Status Code:** Check for an exact match with the expected status code (eg: `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`).
2. **Response Schema:** Verify Response Body has correct JSON Schema / Contract structure as defined.
3. **Key Business Fields:** Check important data fields in Response Body with exact value or pattern match (use Soft Assertions when checking multiple fields at the same time).
4. **Error Response Detail (Negative Cases):** For error scenarios, check exactly what `errorCode`, `message` or `details` returns, don't just check the Status Code.
5. **Response Time / SLA:** Check the response time is within the allowed threshold (eg: `< 2000ms`) if there is an SLA requirement.
6. **Headers Check:** Check Content-Type (eg `application/json`) and important Security Headers when needed.

---

## 3. Authentication & Security Management

- **DO NOT hardcode** passwords, secret keys, API tokens directly in the source code or test data file.
- Read credentials and base URL from environment variables (`.env`, config files, or system environment variables).
- Manage **Token Lifecycle** effectively:
  - Get Auth Token at Setup step (`beforeAll`, `@BeforeClass`, or Shared Fixture).
  - Reuse tokens between test cases to optimize runtime.
  - Handles the scenario of automatically refreshing tokens when tokens expire.
- **Masking Sensitive Data:** Automatically hide or mask sensitive information (Password, Token, Credit Card) in log files and test execution reports.

---

## 4. Test Data Rules

- Newly created data via API (Username, Email, Code/ID) **REQUIRED** must be dynamic, independent data and **traceable**:
  ```
  Format: auto_api_[testName]_[timestamp]_[random]
  For example: auto_api_createUser_1712049200_a8f2@test.com
  ```
- **Cleanup / Teardown:** Test cases that create test data (`POST`) should have a cleanup step (`DELETE`) in the Teardown section (`afterEach`, `afterAll`, `@AfterClass`) to avoid dirtying the test environment database.
- Use **Data-Driven Testing** (TestNG DataProvider, Pytest Parametrize, Playwright Parameterized) when testing the same API with multiple data sets (Input Validation Matrix).

---

## 5. Standardization According to HTTP Methods (HTTP Standards & Idempotency)

| HTTP Method | Operation | Expected Status | Idempotent | Testing Notes |
|---|---|---|---|---|
| **GET** | Read | 200 OK | ✅ Yes | Read-only. DO NOT change server data. |
| **POST** | Create | 201 Created / 200 OK | ❌ No | Returns the newly created ID or resource information. Calling the same payload twice creates 2 different records. |
| **PUT** | Update (Replace) | 200 OK / 204 No Content | ✅ Yes | Update all objects. Missing an optional field can reset that field. Calling N times gives the same result. |
| **PATCH** | Update (Partial) | 200 OK | ❌/✅ Depends on API | Update only the passed field. Fields that are not transmitted must retain their old value. |
| **DELETE** | Remove | 200 OK / 204 No Content | ✅ Yes | Delete resources. Calling `GET` again after deleting that resource MUST return `404 Not Found`. |

---

## 6. Run Test & Automatically Fix Errors (Auto-Heal Workflow)

When running API Automation test by command line:

1. **Analyze specific error Log:**
   - **Status Code mismatch:** Check the Request Body payload again, Headers, or Auth.
   - **Schema Mismatch:** Check if the backend API has changed the response structure.
   - **401/403 Error:** Check if the token obtained is valid or expired.
   - **404 Not Found:** Check if Path variables, Base URL, or Resource ID have been deleted.
   - **500 Internal Server Error:** Backend Server side error log (need to notify the dev if data sent is according to spec).
2. **Edit code & Re-run:** Update test/model code, rerun test verification until PASS is stable.

---

## 7. OWASP API Security & Advanced Protocol Checklist (ADDITIONAL REQUIRED)

All API Test Cases generated **MUST** apply the following advanced testing rules:

| # | Testing Rules | Description & Expectations | Status Code |
|---|---|---|---|
| 1 | **BOLA / IDOR (Broken Object Level Auth)** | User A sends his token but changes `id` to User B's resource in URL/Body. | **403 Forbidden** |
| 2 | **Mass Assignment** | Enclosing disallowed system/administrative properties (`role: "ADMIN"`, `isAdmin: true`, `createdAt`, `id`). | **200/201** (but removed) or **400** |
| 3 | **Content Negotiation & Content-Type** | Send `Content-Type: text/plain` or `application/xml` instead of `application/json`. | **415 Unsupported Media Type** |
| 4 | **Malformed Payload** | Sending Request Body JSON has a syntax error (`{ "name": }`). | **400 Bad Request** |
| 5 | **Oversized Payload** | Send a Request Body whose size exceeds the limit (eg > 10MB JSON). | **413 Payload Too Large** |
| 6 | **Unrestricted Resource Consumption** | Spamming N requests continuously in a very short time. | **429 Too Many Requests** |
| 7 | **Race Condition / Concurrency** | Sending 2 parallel requests creates duplicate unique data at the same millisecond. | 1 **201 Created**, 1 **409 Conflict** |
| 8 | **ReDoS / Stress Payload** | Send an extremely long string (eg 10,000 chars) in the password/input field to test against server crashes. | **400 / 422** |
| 9 | **Sensitive Data Exposure** | Verify Response Body **NEVER** returns `password`, `hash`, `secretKey` in any endpoint. | **200 OK** (No Secrets in Body) |
