# Framework validation — 2026-09-25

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
