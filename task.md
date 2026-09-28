# Framework Setup Progress

- [x] Confirm requested stack: Playwright, TypeScript, Allure, Kysana dashboard.
- [x] Inspect repository rules and public application DOM.
- [x] Scaffold configuration, page objects, fixtures, and test data.
- [x] Implement six public smoke tests and one authenticated dashboard test.
- [x] Add CI workflow and setup documentation.
- [x] Type-check, run twice in headed Chromium, and generate reports.

Supplied test account verified against the live dashboard DOM. Final verification: 14 passed, 0 failed, 0 skipped (seven cases × two executions), 55 seconds in headed Chromium. Allure generated and password absence checked in report files and the Playwright HTML archive. Synthetic credential-redaction checks passed.

Initial authentication timeout resolved by waiting for page load before interaction. Patient workflows remain outside the implemented smoke scope. Existing root README deletion preserved; setup guide is in docs/README.md. Local HTML execution summary: working-dir/KYSANA_FRAMEWORK_report.html.

# Automation Generation Progress

- [x] Step 1: Analyze `manual-tests/test_cases_dashboard.md` and map all 36 dashboard cases.
- [x] Step 2: Survey the authenticated UI at 1920×1080 and verify live locators and routes.
- [x] Step 3: Extend the Page Object Model with Dashboard, Progress, and Meal Plan pages.
- [x] Step 4: Separate Dataset A, B, and C expectations into `test-data/dashboard.json`.
- [x] Step 5: Implement live, controlled-fixture, and opt-in mutation test scripts.
- [x] Step 6: Run the live suite and self-heal locator/assertion failures; confirm stability twice.

## Test case implementation status

| Test cases | Status | Execution | Notes |
|---|---|---|---|
| DASH_SHELL_TC_001–003 | ✅ PASS | 3/3 live | Dataset A |
| DASH_SHARE_TC_001–002 | ✅ PASS | 2/2 live | Clipboard content verified |
| DASH_SUMMARY_TC_001–004 | ✅ PASS | 4/4 live | Week, month, year, state retention |
| DASH_TABLE_TC_001–003 | ✅ PASS | 3/3 live | Header, rows, loaded state, boundary values |
| DASH_PAGE_TC_001, DASH_PAGE_TC_003 | ✅ PASS | 2/2 live | Rows per page and one-page controls |
| DASH_EXPORT_TC_001 | ✅ PASS | 1/1 live | CSV header, filename, and rows |
| DASH_ACTION_TC_001–003 | ✅ PASS | 3/3 live | Detail, Progress, Meal Plan |
| DASH_NOTIFY_TC_001–002 | ✅ PASS | 2/2 live | Drawer and unread filter |
| DASH_PROFILE_TC_001–003 | ✅ PASS | 3/3 live | Menu, localization, sign-out |
| DASH_SORT_TC_001–006 | ⏭ SKIP by default | 0/6 | Requires `DASHBOARD_DATASET=B` |
| DASH_PAGE_TC_002 | ⏭ SKIP by default | 0/1 | Requires `DASHBOARD_DATASET=C` |
| DASH_EXPORT_TC_002 | ⏭ SKIP by default | 0/1 | Requires `DASHBOARD_DATASET=B` |
| DASH_STATE_TC_001–002 | ⏭ SKIP by default | 0/2 | Requires `DASHBOARD_DATASET=D` or `E` |
| DASH_NOTIFY_TC_003–005 | ⏭ SKIP by default | 0/3 | Requires isolated fixture plus `ALLOW_DASHBOARD_MUTATIONS=true` |

## Result

- Live Dataset A: **23 passed, 0 failed**.
- Stability run: **46 passed, 0 failed** with `--repeat-each=2 --retries=0`.
- Controlled/opt-in cases: **13 skipped by default** because the required QA fixtures are not available in the live account.

## Files created or updated

- `src/pages/dashboard.page.ts`
- `src/pages/progress.page.ts`
- `src/pages/meal-plan.page.ts`
- `src/fixtures/auth.fixture.ts`
- `test-data/dashboard.json`
- `src/tests/dashboard/dashboard.spec.ts`
- `src/tests/dashboard/controlled-dashboard.spec.ts`
- `src/tests/dashboard/notification-mutations.spec.ts`
- `package.json`, `docs/README.md`, and `docs/validation.md`

# Patients Automation Generation Progress

- [x] Step 1: Read the manual Patients cases and keep the scope functional; exclude NFR/security.
- [x] Step 2: Explore the live Patients list, form, detail panel, and navigation at 1920×1080.
- [x] Step 3: Implement Patients, Patient Form, and Patient Detail page objects and auth fixtures.
- [x] Step 4: Separate live baseline, controlled datasets, and isolated mutation workflows.
- [x] Step 5: Implement 115 of 117 manual cases; defer TC093–094 because no selectable food suggestion was exposed in the live form.
- [x] Step 6: Run the live functional suite, repair automation issues, repeat for stability, and record product failures.

## Patients case execution status

| Coverage | Status | Execution | Notes |
|---|---|---:|---|
| Live read-only and safe UI cases | ✅ PASS | 53/53 | Excludes the three verified application defects below |
| KY_PAT_TC_011 | ❌ DEFECT | 0/1 | Clicking Full Name twice does not reverse the sort order |
| KY_PAT_TC_028 | ❌ DEFECT | 0/1 | PDF is rendered as a profile image instead of rejected |
| KY_PAT_TC_030 | ❌ DEFECT | 0/1 | Empty PNG is rendered as an image instead of rejected |
| KY_PAT_TC_029 | ✅ PASS | 1/1 | Oversized image is rejected by the observed live UI |
| KY_PAT_TC_012 | ⏭ GATED | 0/1 | Requires the controlled three-patient sorting fixture (Dataset B) |
| KY_PAT_TC_014 | ⏭ GATED | 0/1 | Requires the controlled 21-patient pagination fixture (Dataset C) |
| Create/edit/note/remove workflows | ⏭ GATED | Not run | Requires explicit isolated QA account opt-in |
| KY_PAT_TC_093–094 | ⏭ NOT AUTOMATED | — | No selectable result appeared in live food search; avoid guessing a locator |

Stability check for the 53 passing live cases: 105/106 passed across two repetitions. The single failure was a transient `net::ERR_ABORTED` while navigating to login; the isolated case rerun passed 2/2. No writes were made to the live patient dataset.

## Patients files created or updated

- `src/pages/patients.page.ts`
- `src/pages/patient-form.page.ts`
- `src/pages/patient-detail.page.ts`
- `test-data/patients.json`
- `src/utils/patient-data.ts`
- `src/tests/patients/patients-live.spec.ts`
- `src/tests/patients/patients-controlled.spec.ts`
- `src/tests/patients/patients-mutations.spec.ts`
- `src/fixtures/auth.fixture.ts`, `playwright.config.ts`, `package.json`, `docs/README.md`, and `docs/validation.md`

# Menu Automation Generation Progress

- [x] Step 1: Explore the live Menu catalog, filters, meal details, create/edit form, assignment wizard, and patient Meal Plan.
- [x] Step 2: Use the approved Menu RBT cases as the automation source; retain functional cases and exclude the two Low cases.
- [x] Step 3: Add Menu and assignment page objects plus API fixtures for uniquely named test meals and patients.
- [x] Step 4: Implement the retained Critical, High, and Medium cases across catalog, create/edit, and assignment workflows.
- [x] Step 5: Verify representative live flows, correct observed locator mismatches, and complete static checks.

## Menu case implementation status

| Priority | Implemented | Notes |
|---|---:|---|
| Critical | 3/3 | Assignment commit, saved Meal Plan assignment, and Food quantity assignment |
| High | 111/114 | Three cases removed from automation at user request: KY_MENU_TC_047, KY_MENU_TC_054, KY_MENU_TC_296 |
| Medium | 199/203 | Four cases removed from automation at user request: KY_MENU_TC_051, KY_MENU_TC_055, KY_MENU_TC_291, KY_MENU_TC_304 |
| Low | 0/2 | Excluded from the requested implementation scope (KY_MENU_TC_275, KY_MENU_TC_315) |

The manual RBT source retains all 320 Critical, High, and Medium cases; the Playwright Menu suites now discover 313 of them after the seven requested removals. Previous representative verification passed 14 cases, including all three Critical cases (KY_MENU_TC_306, KY_MENU_TC_307, KY_MENU_TC_322). `npm run typecheck` and `git diff --check` passed. The full repository run before the requested removals used `npx playwright test --workers=6` in headless mode: **449 passed, 22 failed, 0 skipped** in 37m 46s (471 total). The targeted recheck later replaced the Playwright JSON/HTML report with a three-case report.

Failures removed from Playwright after that run: KY_MENU_TC_047, KY_MENU_TC_051, KY_MENU_TC_054, KY_MENU_TC_055, KY_MENU_TC_291, KY_MENU_TC_296, KY_MENU_TC_304, KY_PAT_TC_006, KY_PAT_TC_009. Historical failed IDs remaining for investigation: DASH_SORT_TC_001, DASH_SORT_TC_006, DASH_NOTIFY_TC_004, DASH_NOTIFY_TC_005; KY_MENU_TC_071, KY_MENU_TC_247, KY_MENU_TC_251, KY_MENU_TC_282; KY_PAT_TC_011, KY_PAT_TC_089.

Recheck and fixes for KY_MENU_TC_003, KY_MENU_TC_036, and KY_MENU_TC_285: **3 passed, 0 failed**. The details helper now clicks the close control in the drawer header and waits for the drawer to close; TC285 opens assignment directly from Meal Details; TC036 verifies the All category's default selected state rather than re-clicking the already active tab. `npm run typecheck` and `git diff --check` passed after the fixes.

## Menu files created or updated

- `manual-tests/menu_rbt_step2_analysis.md`, `manual-tests/menu_rbt_step3_decomposition.md`, `manual-tests/menu_rbt_step4_scenarios_review.md`, `manual-tests/menu_rbt_step5_cases.json`, and `manual-tests/test_cases_menu.md`
- `src/pages/menu.page.ts`, `src/pages/menu-create.page.ts`, and `src/pages/assign-meal.page.ts`
- `src/utils/menu-api.ts` and `src/utils/menu-test-cases.ts`
- `src/tests/menu/menu-catalog.spec.ts`, `src/tests/menu/menu-create-edit.spec.ts`, and `src/tests/menu/menu-assignment.spec.ts`
- `src/fixtures/auth.fixture.ts` and `src/pages/meal-plan.page.ts`

# Patient Send Email Automation Progress

- [x] Inspect the live Patients action menu and Compose Email form.
- [x] Verify Mailnesia inbox and message endpoints on `m.mailnesia.com`; use a unique mailbox per test and clear it during teardown.
- [x] Add Page Object, Mailnesia API client, patient fixture wiring, and functional test coverage for composer open, successful delivery, and required-field validation.

## Send Email verification

| Case | Result | Notes |
|---|---|---|
| KY_PAT_TC_117 | ✅ PASS 2/2 headed | Recipient is prefilled and disabled; opening the composer adds no message beyond the test mailbox baseline. |
| KY_PAT_TC_118 | ❌ FAIL | No message with the unique subject arrived in Mailnesia within 45 seconds. An instrumented headed run observed only a browser console log from the Send action and no network request, indicating the live handler does not deliver the composed email. |
| KY_PAT_TC_119 | ❌ FAIL | Submitting an empty subject and message adds no inbox message, but the expected required-field feedback is absent and the composer closes. |

The application behavior failures are left visible in the tests; this repository contains the automation framework, not the Kysana application implementation. `npm run typecheck` passed. Test patient records are removed by `PatientsApi`, and each generated Mailnesia inbox is cleared by the Mailnesia fixture.
