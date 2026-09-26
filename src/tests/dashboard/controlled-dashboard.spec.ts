import { readFile } from 'node:fs/promises';
import { test, expect } from '../../fixtures/auth.fixture';
import { seedSortingPatients } from '../../utils/live-patient-fixtures';
import { DashboardPage } from '../../pages/dashboard.page';
import type { PatientRecord } from '../../utils/patients-api';

async function tableValues(page: DashboardPage, index: number): Promise<string[]> {
  return page.table.getByRole('row').evaluateAll((rows, cellIndex) => rows.slice(1).map(row => row.querySelectorAll('td')[cellIndex].textContent?.trim() ?? ''), index);
}

async function expectNumericSort(page: DashboardPage, column: string, index: number): Promise<void> {
  await page.sortBy(column);
  const ascending = (await tableValues(page, index)).map(value => Number(value.replace(/[^\d.]/g, '')));
  expect(ascending).toEqual([...ascending].sort((a, b) => a - b));
  await page.sortBy(column);
  const descending = (await tableValues(page, index)).map(value => Number(value.replace(/[^\d.]/g, '')));
  expect(descending).toEqual([...descending].sort((a, b) => b - a));
}

test.describe('Dashboard live sorting and export', () => {
  let sortingPatients: PatientRecord[];

  test.beforeEach(async ({ patientsApi, dashboardPage, testIdentity }) => {
    sortingPatients = await test.step('Create two patients for table sorting', async () =>
      seedSortingPatients(patientsApi, testIdentity.email));
    await dashboardPage.open();
  });

  test('DASH_SORT_TC_001 sorts Full Name ascending and descending', async ({ dashboardPage }) => {
    for (const patient of sortingPatients) {
      await expect(dashboardPage.patientRow(patient.name)).toBeVisible();
    }
    const ascending = [...await dashboardPage.patientNames()].sort((a, b) => a.localeCompare(b));
    await expect.poll(() => dashboardPage.patientNames()).toEqual(ascending);
    await dashboardPage.sortBy('Full Name');
    await expect.poll(() => dashboardPage.patientNames()).toEqual([...ascending].reverse());
    await dashboardPage.sortBy('Full Name');
    await expect.poll(() => dashboardPage.patientNames()).toEqual(ascending);
  });

  test('DASH_SORT_TC_003 sorts Adherence ascending and descending', async ({ dashboardPage }) => {
    await expectNumericSort(dashboardPage, 'Adherence', 2);
  });

  test('DASH_SORT_TC_006 sorts Last logged without losing live rows', async ({ dashboardPage }) => {
    const before = await dashboardPage.patientNames();
    await dashboardPage.sortBy('Last logged');
    await expect(dashboardPage.table.getByRole('row')).toHaveCount(before.length + 1);
    await dashboardPage.sortBy('Last logged');
    expect((await dashboardPage.patientNames()).sort()).toEqual([...before].sort());
  });

  test('DASH_EXPORT_TC_002 exports the active descending sort order', async ({ page, dashboardPage }) => {
    await dashboardPage.sortBy('Full Name');
    await dashboardPage.sortBy('Full Name');
    const expected = await dashboardPage.patientNames();
    const downloadPromise = page.waitForEvent('download');
    await dashboardPage.exportButton.click();
    const download = await downloadPromise;
    const downloadPath = await download.path();
    expect(downloadPath).not.toBeNull();
    const rows = (await readFile(downloadPath!, 'utf8')).trim().split(/\r?\n/);
    expect(rows[0]).toBe('Name,UID,Gender,Adherence (%),Carbs (g),Protein (g),Fat (g),Calories,Last logged');
    expect(rows.slice(1).map(row => row.split(',')[0].replace(/^"|"$/g, ''))).toEqual(expected);
  });
});

test.describe('Dashboard live page and error states', () => {
  test('DASH_PAGE_TC_002 keeps a live one-page list within its boundaries', async ({ dashboardPage, patientsApi }) => {
    await dashboardPage.waitUntilLoaded();
    const count = (await patientsApi.list()).length;
    await dashboardPage.selectRowsPerPage('10');
    await expect(dashboardPage.footerSummary).toHaveText(`Showing ${count} out of ${count}`);
    await expect(dashboardPage.pageNumber(1)).toBeVisible();
  });

  test('DASH_STATE_TC_001 displays an empty patient search result', async ({ patientsPage }) => {
    await patientsPage.search('auto-no-patient-match-000');
    await expect(patientsPage.footerSummary).toHaveText('Showing 0 out of 0');
    await expect(patientsPage.loadingRow).toBeHidden();
  });

  test('DASH_STATE_TC_002 keeps the dashboard shell usable when its client API fails', async ({ page, dashboardPage }) => {
    await page.route('**/api/v1/nutritionist/clients', route => route.abort('failed'));
    await page.reload({ waitUntil: 'load' });
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.summaryHeading).toBeVisible();
    await expect(dashboardPage.monitoringHeading).toBeVisible();
    await expect(dashboardPage.loadingCell).toBeHidden();
  });
});
