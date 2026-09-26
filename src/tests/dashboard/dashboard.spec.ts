import { readFile } from 'node:fs/promises';
import { test, expect } from '../../fixtures/auth.fixture';
import type { PatientRecord } from '../../utils/patients-api';

const dashboardUrl = /\/nutritionist\/dashboard\/?$/;

test.describe('Authenticated dashboard @regression', () => {
  let patients: PatientRecord[];
  let selectedPatient: PatientRecord;

  test.beforeEach(async ({ dashboardPage, patientsApi }) => {
    patients = await patientsApi.list();
    selectedPatient = patients[0];
    expect(selectedPatient, 'The live account needs one patient for detail flows').toBeDefined();
    await dashboardPage.waitUntilLoaded();
  });

  test('DASH_SHELL_TC_001 renders the authenticated Dashboard @smoke', async ({ page, dashboardPage }) => {
    await expect(page).toHaveURL(dashboardUrl);
    await expect(page).toHaveTitle('Kysana - Nutrition Platform');
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.summaryHeading).toBeVisible();
    await expect(dashboardPage.monitoringHeading).toBeVisible();
    await expect(dashboardPage.summaryCard('ACTIVE PATIENTS')).toContainText(String(patients.length));
    await expect(dashboardPage.summaryCard('PENDING REQUESTS')).toContainText(/\d+/);
    await expect(dashboardPage.summaryCard('AVG. ADHERENCE')).toContainText(/\d+\s*%/);
    await expect(dashboardPage.table).toBeVisible();
  });

  test('DASH_SHELL_TC_002 follows sidebar navigation links @smoke', async ({ page, dashboardPage }) => {
    await dashboardPage.patientsLink.click();
    await expect(page).toHaveURL(/\/nutritionist\/clients\/?$/);
    await expect(page.getByRole('heading', { name: 'Patients', exact: true })).toBeVisible();

    await dashboardPage.menuLink.click();
    await expect(page).toHaveURL(/\/nutritionist\/menu\/?$/);
    await expect(page.getByRole('heading', { name: 'Menu', exact: true })).toBeVisible();

    await dashboardPage.settingsLink.click();
    await expect(page).toHaveURL(/\/nutritionist\/settings\/?$/);
    await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();

    await dashboardPage.dashboardLink.click();
    await expect(page).toHaveURL(dashboardUrl);
    await expect(dashboardPage.heading).toBeVisible();
  });

  test('DASH_SHELL_TC_003 retains the authenticated Dashboard after reload @smoke', async ({ page, dashboardPage }) => {
    await page.reload({ waitUntil: 'load' });
    await dashboardPage.waitUntilLoaded();
    await expect(page).toHaveURL(dashboardUrl);
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.summaryHeading).toBeVisible();
    await expect(dashboardPage.monitoringHeading).toBeVisible();
  });

  test('DASH_SHARE_TC_001 copies the patient connection code', async ({ page, context, dashboardPage }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(page.url()).origin });
    const code = (await page.getByText(/NUTR\d+/).first().innerText()).trim();
    await dashboardPage.copyCodeButton.click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText()), {
      message: 'Copy Code should place the displayed connection code on the clipboard',
    }).toBe(code);
  });

  test('DASH_SHARE_TC_002 copies the patient connection link', async ({ page, context, dashboardPage }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(page.url()).origin });
    const code = (await page.getByText(/NUTR\d+/).first().innerText()).trim();
    await dashboardPage.copyLinkButton.click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText()), {
      message: 'Copy Link should place the current connection URL on the clipboard',
    }).toMatch(new RegExp(`^https://.*${code}$`));
  });

  test('DASH_SUMMARY_TC_001 displays the default weekly summary @smoke', async ({ dashboardPage }) => {
    await expect(dashboardPage.periodSubtitle('week')).toBeVisible();
    await expect(dashboardPage.weekButton).toBeVisible();
    await expect(dashboardPage.summaryCard('ACTIVE PATIENTS')).toContainText(String(patients.length));
    await expect(dashboardPage.summaryCard('PENDING REQUESTS')).toContainText(/\d+/);
    await expect(dashboardPage.summaryCard('AVG. ADHERENCE')).toContainText(/\d+\s*%/);
    await expect(dashboardPage.footerSummary).toHaveText(`Showing ${patients.length} out of ${patients.length}`);
  });

  test('DASH_SUMMARY_TC_002 updates the summary for This Month', async ({ dashboardPage }) => {
    await dashboardPage.selectPeriod('month');
    await expect(dashboardPage.periodSubtitle('month')).toBeVisible();
    await expect(dashboardPage.summaryCard('ACTIVE PATIENTS')).toContainText(String(patients.length));
    await expect(dashboardPage.footerSummary).toHaveText(`Showing ${patients.length} out of ${patients.length}`);
  });

  test('DASH_SUMMARY_TC_003 updates the summary for This Year', async ({ dashboardPage }) => {
    await dashboardPage.selectPeriod('year');
    await expect(dashboardPage.periodSubtitle('year')).toBeVisible();
    await expect(dashboardPage.summaryCard('ACTIVE PATIENTS')).toContainText(String(patients.length));
    await expect(dashboardPage.footerSummary).toHaveText(`Showing ${patients.length} out of ${patients.length}`);
  });

  test('DASH_SUMMARY_TC_004 preserves table state while switching periods', async ({ dashboardPage }) => {
    const expectedNames = patients.map(patient => patient.name);
    for (const period of ['month', 'year', 'week'] as const) {
      await dashboardPage.selectPeriod(period);
      await expect.poll(() => dashboardPage.patientNames()).toEqual(expectedNames);
      await expect(dashboardPage.rowsPerPage).toHaveValue('10');
    }
  });

  test('DASH_TABLE_TC_001 renders monitoring headers, rows, and actions @smoke', async ({ dashboardPage }) => {
    for (const header of ['Full Name', 'Gender', 'Adherence', 'Carbohydrates', 'Protein', 'Fat', 'Cal', 'Last logged', 'Action']) {
      await expect(dashboardPage.columnHeader(header), `Expected ${header} table header`).toBeVisible();
    }

    for (const patient of patients) {
      const row = dashboardPage.patientRow(patient.name);
      const cells = row.getByRole('cell');
      await expect(row, `Expected row for ${patient.name}`).toBeVisible();
      await expect(cells.nth(0)).toContainText(patient.name);
      await expect(cells.nth(1)).toHaveText(patient.gender ?? 'Unknown');
      await expect(cells.nth(2)).toContainText('%');
      await expect(cells.nth(3)).toHaveText(patient.carbs ?? '0g');
      await expect(cells.nth(4)).toHaveText(patient.protein ?? '0g');
      await expect(cells.nth(5)).toHaveText(patient.fat ?? '0g');
      await expect(cells.nth(6)).toHaveText(patient.calories ?? '0kcal');
      await expect(row.getByRole('button', { name: 'Meal Plan', exact: true })).toHaveCount(1);
      await expect(row.getByRole('button', { name: 'View', exact: true })).toHaveCount(1);
    }
  });

  test('DASH_TABLE_TC_002 replaces table loading with loaded data @smoke', async ({ dashboardPage }) => {
    await expect(dashboardPage.loadingCell).toBeHidden();
    await expect(dashboardPage.footerSummary).toHaveText(`Showing ${patients.length} out of ${patients.length}`);
    await expect.poll(() => dashboardPage.patientNames()).toEqual(
      patients.map(patient => patient.name),
    );
  });

  test('DASH_TABLE_TC_003 renders live monitoring values', async ({ dashboardPage }) => {
    const cells = dashboardPage.patientRow(selectedPatient.name).getByRole('cell');
    await expect(cells.nth(1)).toHaveText(selectedPatient.gender ?? 'Unknown');
    await expect(cells.nth(2)).toContainText('%');
    await expect(cells.nth(3)).toHaveText(selectedPatient.carbs ?? '0g');
    await expect(cells.nth(6)).toHaveText(selectedPatient.calories ?? '0kcal');
    await expect(cells.nth(7)).not.toBeEmpty();
  });

  test('DASH_PAGE_TC_001 validates rows-per-page values and boundaries', async ({ dashboardPage }) => {
    await expect(dashboardPage.rowsPerPage).toHaveValue('10');
    for (const value of ['20', '50', '10'] as const) {
      await dashboardPage.selectRowsPerPage(value);
      await expect(dashboardPage.rowsPerPage).toHaveValue(value);
    }
  });

  test('DASH_PAGE_TC_003 disables pagination controls for the current one-page list', async ({ page, dashboardPage }) => {
    await expect(dashboardPage.pageNumber(1)).toBeVisible();
    await expect(dashboardPage.footerSummary).toHaveText(`Showing ${patients.length} out of ${patients.length}`);
    await expect(page.locator('button:disabled')).toHaveCount(2);
  });

  test('DASH_EXPORT_TC_001 exports the live patient table to CSV', async ({ page, dashboardPage }) => {
    const downloadPromise = page.waitForEvent('download');
    await dashboardPage.exportButton.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^patients-export-\d{4}-\d{2}-\d{2}\.csv$/);
    const downloadPath = await download.path();
    expect(downloadPath).not.toBeNull();
    const csv = await readFile(downloadPath!, 'utf8');
    const rows = csv.trim().split(/\r?\n/);
    expect(rows[0]).toBe('Name,UID,Gender,Adherence (%),Carbs (g),Protein (g),Fat (g),Calories,Last logged');
    expect(rows).toHaveLength(patients.length + 1);
    expect(rows.slice(1).map(row => row.split(',')[0].replace(/^"|"$/g, ''))).toEqual(patients.map(patient => patient.name));
  });

  test('DASH_ACTION_TC_001 opens and closes the selected patient detail view', async ({ dashboardPage }) => {
    await dashboardPage.openPatientDetails(selectedPatient.name);
    await expect(dashboardPage.patientDetailHeading(selectedPatient.name)).toBeVisible();
    await expect(dashboardPage.page.getByRole('heading', { name: 'Lifestyle & Medical Profile', exact: true })).toBeVisible();
    await expect(dashboardPage.page.getByRole('button', { name: 'View Progress', exact: true })).toBeVisible();
    await expect(dashboardPage.page.getByRole('button', { name: 'Meal Plan', exact: true }).last()).toBeVisible();
    await dashboardPage.closePatientDetails();
    await expect(dashboardPage.patientDetailHeading(selectedPatient.name)).toBeHidden();
    await expect(dashboardPage.heading).toBeVisible();
  });

  test('DASH_ACTION_TC_002 opens patient progress and returns to Dashboard', async ({ page, dashboardPage, progressPage }) => {
    await dashboardPage.openPatientDetails(selectedPatient.name);
    await dashboardPage.openProgress();
    await expect(page).toHaveURL(/\/nutritionist\/clients\/[^/]+\/progress\/?$/);
    await expect(progressPage.heading).toBeVisible();
    await expect(progressPage.patientLabel).toHaveText(`Progress for ${selectedPatient.name}`);
    await expect(progressPage.todayButton).toBeVisible();
    await expect(progressPage.weekButton).toBeVisible();
    await expect(progressPage.monthButton).toBeVisible();
    await progressPage.goBackButton.click();
    await expect(page).toHaveURL(dashboardUrl);
    await dashboardPage.waitUntilLoaded();
    await expect(dashboardPage.heading).toBeVisible();
  });

  test('DASH_ACTION_TC_003 opens the selected patient meal plan and returns to Dashboard', async ({ page, dashboardPage, mealPlanPage }) => {
    await dashboardPage.openMealPlan(selectedPatient.name);
    await expect(page).toHaveURL(/\/nutritionist\/clients\/[^/]+\/meal-plan\/?$/);
    await expect(mealPlanPage.heading).toBeVisible();
    await expect(mealPlanPage.weekLabel).toBeVisible();
    await expect(mealPlanPage.chartViewButton).toBeVisible();
    await expect(mealPlanPage.addMealSlotButton).toBeVisible();
    await expect(mealPlanPage.exportButton).toBeVisible();
    await expect(mealPlanPage.cancelButton).toBeVisible();
    await expect(mealPlanPage.saveButton).toBeVisible();
    await mealPlanPage.goBackButton.click();
    await expect(page).toHaveURL(dashboardUrl);
    await dashboardPage.waitUntilLoaded();
    await expect(dashboardPage.heading).toBeVisible();
  });

  test('DASH_NOTIFY_TC_001 opens the notification drawer', async ({ dashboardPage }) => {
    await dashboardPage.openNotifications();
    await expect(dashboardPage.notificationHeading).toBeVisible();
    await expect(dashboardPage.allNotificationsButton).toBeVisible();
    await expect(dashboardPage.unreadNotificationsButton).toBeVisible();
    await expect(dashboardPage.newNotificationCount).toBeVisible();
    await expect(dashboardPage.notificationCardHeading('Data sync warning')).toBeVisible();
  });

  test('DASH_NOTIFY_TC_002 filters notifications between All and UNREAD', async ({ page, dashboardPage }) => {
    await dashboardPage.openNotifications();
    await dashboardPage.unreadNotificationsButton.click();
    await expect(page.getByRole('heading', { name: 'Notification Example', exact: true })).toHaveCount(3);
    await dashboardPage.allNotificationsButton.click();
    await expect(page.getByRole('heading', { name: 'User account created', exact: true })).toBeVisible();
    await expect(dashboardPage.notificationCardHeading('Data sync warning')).toBeVisible();
  });

  test('DASH_PROFILE_TC_001 opens and closes the profile menu', async ({ dashboardPage }) => {
    await dashboardPage.openProfileMenu();
    await expect(dashboardPage.languageButton).toBeVisible();
    await expect(dashboardPage.signOutButton).toBeVisible();
    await dashboardPage.closeProfileMenu();
    await expect(dashboardPage.languageButton).toBeHidden();
  });

  test('DASH_PROFILE_TC_002 switches German and French dashboard labels, then restores English', async ({ page, dashboardPage }) => {
    await dashboardPage.openLanguageMenu();
    await page.getByRole('button', { name: 'Deutsch', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Armaturenbrett', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Aktive Patientenüberwachung', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Diese Woche', exact: true })).toBeVisible();

    await dashboardPage.openLanguageMenu();
    await page.getByRole('button', { name: 'Français', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Tableau de bord', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Suivi des patients actifs', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cette semaine', exact: true })).toBeVisible();

    await dashboardPage.openLanguageMenu();
    await page.getByRole('button', { name: 'English', exact: true }).click();
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.monitoringHeading).toBeVisible();
  });
});
