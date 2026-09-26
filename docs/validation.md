# Framework validation — 2026-09-25

## Live Patients and Dashboard run

- Removed dataset and mutation environment gates from the six authenticated feature specs. Test discovery lists 153 active cases, and the runs below had no skips.
- Inspected the live network: `GET` and `POST /api/v1/nutritionist/clients`, `DELETE /api/v1/nutritionist/clients/{clientUserId}/delete`. A live create and delete both returned 200. The account returned 403 when all three patient slots were occupied.
- With the user's authorization, removed Max Mustermann and tue to make two temporary-patient slots. The final API check showed one existing patient and zero `auto_` patients.
- `npx playwright test src/tests/dashboard src/tests/patients/patients-live.spec.ts src/tests/patients/patients-controlled.spec.ts --project=authenticated`: 83 passed, 11 failed, 0 skipped. The failures are dashboard sorts (4), notification persistence/actions (3), Patients sorts (2), and PDF/empty-image validation (2).
- `npx playwright test src/tests/patients/patients-mutations.spec.ts --project=authenticated`: 53 passed, 6 failed, 0 skipped. Five failures were test assumptions about Age visibility, pounds rounding, edit-form Email locator, health-data consent, and cancel navigation; each corrected case passed its focused rerun (5/5). The remaining failure is KY_PAT_TC_089: the saved allergy detail shows `othersSpecify` instead of the entered `Latex`.
- The live account's three-patient limit prevents a 21-row pagination or truly empty-dashboard scenario. The active checks cover the live one-page boundary and an empty Patients search result. API failure handling is exercised by aborting the live client request.
- Marking all notifications as read issued no `/api/` request; the drawer changes only in the current page and resets after reload. There is no observed notification API to seed or clean up this sample content.
- `npm run typecheck` and `git diff --check` passed. The dashboard name header and its child span were clicked directly with three live patients; neither changed row order.

The sections below record earlier framework runs and fixture-era results.

- `npm install`: successful, 0 reported dependency vulnerabilities.
- `npm run typecheck`: passed.
- `npx playwright test src/tests/dashboard/dashboard.spec.ts --project=authenticated --headed`: 23 passed, 0 failed at 1920×1080.
- `npx playwright test src/tests/dashboard/dashboard.spec.ts --project=authenticated --headed --repeat-each=2 --retries=0`: 46 passed, 0 failed; 23 scenarios passed twice consecutively.
- `npm run allure:generate`: generated `reports/allure-report` from the complete run; statistics confirm 29 passed and 13 intentionally skipped.
- Credential redactor checked using synthetic secrets in step titles and error message/stack/snippet fields.
- Password scan of generated report files and embedded Playwright HTML ZIP: no matches.
- `git diff --check`: passed.

Initial public run passed six cases; authenticated sign-in timed out. Waiting for the page load event before filling the form resolved the focused rerun and the subsequent repeated full suite. No fixed sleeps or local retries were added.

Coverage: public sign-in redirect and controls, native required-email and required-password validation, two malformed-email cases, password-reset navigation, successful login, dashboard shell/monitoring headers, and session persistence after reload. Dashboard data values and patient workflows were not tested. CI YAML was created but not executed on GitHub.

Local reports are ignored by Git. View Allure with `npm run allure:open`, Playwright HTML with `npm run report:html`, or the standalone summary at `working-dir/KYSANA_FRAMEWORK_report.html`.

## Dashboard automation generation validation

- The live Dataset A dashboard suite passed 23/23 cases at 1920×1080.
- The same suite passed 46/46 with `--repeat-each=2 --retries=0`.
- Ten controlled Dataset B–E cases and three notification-mutation cases are implemented and skipped by default until their explicit fixtures are selected.

## Patients automation generation validation

- The live Patients functional suite passed 53/53 cases with the three observed product defects excluded from the green run.
- The same passing selection ran twice: 105/106 passed. One repetition hit a transient `net::ERR_ABORTED` while navigating to login; the focused rerun passed 2/2.
- The three intentionally failing regression checks reproduced live behavior: KY_PAT_TC_011 (Full Name sort does not reverse), KY_PAT_TC_028 (PDF image is accepted/rendered), and KY_PAT_TC_030 (empty PNG image is accepted/rendered).
- KY_PAT_TC_029 (>5 MB image) passed.
- Controlled sorting/pagination and isolated create/edit/remove cases are opt-in and were not run because their fixture accounts are not available in the live account.
- KY_PAT_TC_093–094 remain unautomated because the live food search did not expose a selectable suggestion.
- No patient records were created, edited, or removed in the live dataset.
- `npm run typecheck`, authenticated test discovery, and `git diff --check` passed.

## JSON test-data migration validation

- Dashboard and Patients fixture values in `test-data/dashboard.json` and `test-data/patients.json` match the former TypeScript exports exactly.
- `npm run typecheck`: passed.
- `npm test`: 29 passed, 130 skipped by dataset and mutation gates, 0 failed.
- `PATIENTS_DATASET=LIVE npm run test:patients`: 53 passed, 3 failed. The failures are the previously recorded application defects KY_PAT_TC_011, KY_PAT_TC_028, and KY_PAT_TC_030; all other live patient checks passed.
- Controlled dataset and isolated mutation cases remain gated because their fixture accounts were not selected.

## JSON environment-config migration validation

- Environment defaults and local/CI headless and retry settings moved to `src/config/environment.json`; environment variables still override defaults after `.env` loads.
- `npm run typecheck`: passed.
- `ENV_FILE=/dev/null npm run test:public`: 6 passed using JSON defaults.
- `CI=true ENV_FILE=/dev/null npm run test:list -- --project=chromium`: discovered all 6 public cases with CI defaults.
- `npm test` with the workspace `.env` (`PATIENTS_DATASET=LIVE`): 82 passed, 74 gated skips, and the same three previously recorded application failures, KY_PAT_TC_011, KY_PAT_TC_028, and KY_PAT_TC_030.
