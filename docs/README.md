# Kysana dashboard automation

Playwright Test + TypeScript + Allure 2, with page objects, isolated fixtures, external test data, and GitHub Actions. The root README was already deleted locally when this framework was created; this guide preserves that change.

## Setup

Use Node.js 22+ and Java 17+ (Java is needed to generate/view Allure reports).

```sh
npm ci
npm run browsers:install
cp .env.example .env
npm run typecheck
npm run test:headed
npm run allure:generate
npm run allure:open
```

Run commands from the repository root. Dependencies are locked in package-lock.json. Set `KYSANA_EMAIL` and `KYSANA_PASSWORD` in the ignored `.env` for authenticated tests. A local `.env` has been configured for this workspace. On a fresh clone, use `npm run test:public` without credentials.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run all tests; headed locally, headless in CI |
| `npm run test:smoke` | Run public and authenticated smoke coverage |
| `npm run test:public` | Run six public tests without credentials |
| `npm run test:auth` | Run authenticated dashboard coverage; credentials required |
| `npm run test:dashboard` | Run the live Dataset A dashboard suite |
| `npm run test:dashboard:controlled` | Run Dataset B–E cases when `DASHBOARD_DATASET` selects a fixture |
| `npm run test:dashboard:mutations` | Run notification mutations only with an isolated fixture and explicit opt-in |
| `npm run test:patients` | Run read-only Patients checks when `PATIENTS_DATASET=LIVE` |
| `npm run test:patients:controlled` | Run Patients sorting/pagination with Dataset B or C |
| `npm run test:patients:mutations` | Run Patients create/edit/remove workflows with explicit isolated-account opt-in |
| `npm run test:ui` | Open Playwright UI runner |
| `npm run test:debug` | Debug with Playwright Inspector |
| `npm run test:list` | List discovered tests |
| `npm run typecheck` | Strict TypeScript validation |
| `npm run report:html` | Open Playwright HTML report |
| `npm run allure:generate` | Build Allure HTML from latest results |
| `npm run allure:single` | Generate standalone `reports/allure-single/index.html` |
| `npm run allure:open` | Serve the generated Allure report |

Use `npm run allure:single` after a test run to create one self-contained HTML file. Open `reports/allure-single/index.html` directly in a browser or share that file; no report server is required.

After a successful headed run, `HEADLESS=true npm test` runs headlessly. Use `npx playwright test --repeat-each=2 --headed` for stability verification. Chromium is configured and validated; additional browsers need projects and browser installation before use.

## Configuration

`.env` loads automatically; process environment variables take precedence. `ENV_FILE=.env.staging npm test` selects a separate environment file. `BASE_URL` is the application origin, `TEST_ENV` is the report label, `WORKERS` defaults to one, and timeout settings are milliseconds. `HEADLESS` accepts only `true` or `false`. All local environment files are ignored by Git except `.env.example`.

## Structure

- `src/config/`: validated environment and Allure result cleanup.
- `src/pages/`: verified semantic locators and user actions; assertions stay in tests.
- `src/fixtures/`: test-scoped page objects and generated identities.
- `src/tests/auth/`: six independent public smoke cases.
- `src/tests/dashboard/`: live Dataset A coverage plus controlled Dataset B–E and opt-in mutation specs.
- `src/tests/patients/`: read-only live checks, controlled sorting/pagination, and opt-in isolated-account lifecycle checks.
- `src/utils/`: traceable synthetic identities; explicit seeds produce deterministic values.
- `test-data/`: parameterized malformed email inputs.
- `.github/workflows/playwright.yml`: Chromium CI, type checking, and report artifacts.

Playwright manages browser lifecycle, automatic waits, screenshots, video, and traces; `test.step` supplies structured action reporting without custom click wrappers or fixed delays. Failure evidence is attached through the built-in reporters. Each execution clears only `reports/allure-results` to avoid mixing prior test results; archive reports before rerunning if needed. Run concurrent invocations in separate workspaces to keep output directories isolated.

## Coverage and extension

The public DOM was inspected at 1920×1080 on 2026-09-25. Public coverage: signed-out redirect and form controls, required email, required password, two malformed email cases, and password-reset navigation. Native validity assertions check browser validation rather than application error text. The public suite does not send OTPs or use credentials.

The authenticated project signs in with environment credentials for each test in an isolated context. The live dashboard suite covers the Dataset A shell, navigation, clipboard sharing, summary periods, table values, rows-per-page boundaries, CSV export, patient detail/progress/meal-plan navigation, notification filtering, profile actions, localization, and sign-out. Controlled sorting, multi-page pagination, empty/error states, and notification mutations are implemented as environment-gated specs because the live account does not provide those fixtures. Notification mutations require both `DASHBOARD_DATASET=NOTIFICATIONS` and `ALLOW_DASHBOARD_MUTATIONS=true`. Missing credentials fail explicitly when the authenticated project is selected. Traces and videos are disabled for this project to avoid recording login payloads. The first reporter redacts configured credentials from step titles and error text before other reporters consume them; do not add credentials to custom attachments or logs. Keep any future storage-state files under ignored `playwright/.auth/`. Failure screenshots can contain account data.

Patients coverage is split by data source. Run the read-only live checks with `PATIENTS_DATASET=LIVE npm run test:patients -- --headed`. Use `PATIENTS_DATASET=B npm run test:patients:controlled` for nutrient sorting and `PATIENTS_DATASET=C npm run test:patients:controlled` for 21-row pagination. Create/edit/note/delete cases are skipped unless both `PATIENTS_DATASET=ISOLATED` and `ALLOW_PATIENT_MUTATIONS=true` are set for a dedicated QA account; the suite removes its uniquely emailed test patient after each case. Cases that depend on food search suggestions are not automated because the live form did not expose a selectable result to inspect.

Add a page class, expose it through a fixture, and place independent specs in the matching feature directory. Keep assertions in specs and use role/label locators verified against the live UI. CI retries once, local runs do not retry. CI runs the public suite by default and uses the optional repository variable `BASE_URL`. To include authenticated tests, set repository secrets `KYSANA_EMAIL` and `KYSANA_PASSWORD`, then manually dispatch with `authenticated` enabled.

Integration references: [Playwright configuration](https://playwright.dev/docs/test-configuration) and [Allure Playwright](https://allurereport.org/docs/playwright/).
