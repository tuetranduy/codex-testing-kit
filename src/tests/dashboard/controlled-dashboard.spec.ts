import { readFile } from 'node:fs/promises';
import { test, expect } from '../../fixtures/auth.fixture';
import { dashboardDatasetCPatientNames } from '../../test-data/dashboard.data';
import { DashboardPage } from '../../pages/dashboard.page';

const configuredDataset = process.env.DASHBOARD_DATASET;

async function expectPatientNames(dashboardPage: DashboardPage, names: string[]): Promise<void> {
  await expect.poll(() => dashboardPage.patientNames()).toEqual(names);
}

test.describe('Controlled Dataset B sorting and export @controlled', () => {
  test.skip(configuredDataset !== 'B', 'Set DASHBOARD_DATASET=B and point credentials at the controlled sorting fixture');

  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.waitUntilLoaded();
  });

  test('DASH_SORT_TC_001 sorts Full Name ascending and descending', async ({ dashboardPage }) => {
    await dashboardPage.sortBy('Full Name');
    await expectPatientNames(dashboardPage, ['Patient Alpha', 'Patient Beta', 'Patient Gamma']);
    await dashboardPage.sortBy('Full Name');
    await expectPatientNames(dashboardPage, ['Patient Gamma', 'Patient Beta', 'Patient Alpha']);
  });

  test('DASH_SORT_TC_002 sorts Gender ascending and descending', async ({ dashboardPage }) => {
    await dashboardPage.sortBy('Gender');
    await expectPatientNames(dashboardPage, ['Patient Alpha', 'Patient Beta', 'Patient Gamma']);
    await dashboardPage.sortBy('Gender');
    await expectPatientNames(dashboardPage, ['Patient Gamma', 'Patient Beta', 'Patient Alpha']);
  });

  test('DASH_SORT_TC_003 sorts Adherence ascending and descending', async ({ dashboardPage }) => {
    await dashboardPage.sortBy('Adherence');
    await expectPatientNames(dashboardPage, ['Patient Alpha', 'Patient Beta', 'Patient Gamma']);
    await dashboardPage.sortBy('Adherence');
    await expectPatientNames(dashboardPage, ['Patient Gamma', 'Patient Beta', 'Patient Alpha']);
  });

  test('DASH_SORT_TC_004 sorts macro columns in both directions', async ({ dashboardPage }) => {
    for (const [column, ascending] of [
      ['Carbohydrates', ['Patient Alpha', 'Patient Beta', 'Patient Gamma']],
      ['Protein', ['Patient Alpha', 'Patient Beta', 'Patient Gamma']],
      ['Fat', ['Patient Alpha', 'Patient Beta', 'Patient Gamma']],
    ] as const) {
      await dashboardPage.sortBy(column);
      await expectPatientNames(dashboardPage, [...ascending]);
      await dashboardPage.sortBy(column);
      await expectPatientNames(dashboardPage, [...ascending].reverse());
    }
  });

  test('DASH_SORT_TC_005 sorts Calories ascending and descending', async ({ dashboardPage }) => {
    await dashboardPage.sortBy('Cal');
    await expectPatientNames(dashboardPage, ['Patient Alpha', 'Patient Beta', 'Patient Gamma']);
    await dashboardPage.sortBy('Cal');
    await expectPatientNames(dashboardPage, ['Patient Gamma', 'Patient Beta', 'Patient Alpha']);
  });

  test('DASH_SORT_TC_006 sorts Last logged with missing dates first when ascending', async ({ dashboardPage }) => {
    await dashboardPage.sortBy('Last logged');
    await expectPatientNames(dashboardPage, ['Patient Alpha', 'Patient Beta', 'Patient Gamma']);
    await dashboardPage.sortBy('Last logged');
    await expectPatientNames(dashboardPage, ['Patient Gamma', 'Patient Beta', 'Patient Alpha']);
  });

  test('DASH_EXPORT_TC_002 exports the active descending sort order', async ({ page, dashboardPage }) => {
    await dashboardPage.sortBy('Full Name');
    await dashboardPage.sortBy('Full Name');
    await expectPatientNames(dashboardPage, ['Patient Gamma', 'Patient Beta', 'Patient Alpha']);
    const downloadPromise = page.waitForEvent('download');
    await dashboardPage.exportButton.click();
    const download = await downloadPromise;
    const downloadPath = await download.path();
    expect(downloadPath).not.toBeNull();
    const rows = (await readFile(downloadPath!, 'utf8')).trim().split(/\r?\n/);
    expect(rows[0]).toBe('Name,UID,Gender,Adherence (%),Carbs (g),Protein (g),Fat (g),Calories,Last logged');
    expect(rows[1]).toContain('Patient Gamma');
    expect(rows[1]).toContain('KTEST-003');
  });
});

test.describe('Controlled Dataset C pagination @controlled', () => {
  test.skip(configuredDataset !== 'C', 'Set DASHBOARD_DATASET=C and point credentials at the controlled pagination fixture');

  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.waitUntilLoaded();
  });

  test('DASH_PAGE_TC_002 paginates 21 patients across three pages', async ({ dashboardPage }) => {
    await dashboardPage.selectRowsPerPage('10');
    await expect(dashboardPage.footerSummary).toHaveText('Showing 10 out of 21');
    await expectPatientNames(dashboardPage, dashboardDatasetCPatientNames.slice(0, 10));

    await dashboardPage.pageNumber(2).click();
    await expect(dashboardPage.footerSummary).toHaveText('Showing 10 out of 21');
    await expectPatientNames(dashboardPage, dashboardDatasetCPatientNames.slice(10, 20));

    await dashboardPage.pageNumber(3).click();
    await expect(dashboardPage.footerSummary).toHaveText('Showing 1 out of 21');
    await expectPatientNames(dashboardPage, dashboardDatasetCPatientNames.slice(20));

    await dashboardPage.pageNumber(2).click();
    await expectPatientNames(dashboardPage, dashboardDatasetCPatientNames.slice(10, 20));
  });
});

test.describe('Controlled Dataset D empty state @controlled', () => {
  test.skip(configuredDataset !== 'D', 'Set DASHBOARD_DATASET=D and point credentials at the empty dashboard fixture');

  test('DASH_STATE_TC_001 displays the empty dashboard state', async ({ dashboardPage }) => {
    await dashboardPage.waitUntilLoaded();
    await expect(dashboardPage.summaryHeading).toBeVisible();
    await expect(dashboardPage.summaryCard('ACTIVE PATIENTS')).toContainText('0');
    await expect(dashboardPage.summaryCard('PENDING REQUESTS')).toContainText('0');
    await expect(dashboardPage.summaryCard('AVG. ADHERENCE')).toContainText('0%');
    await expect(dashboardPage.footerSummary).toHaveText('Showing 0 out of 0');
    await expect(dashboardPage.loadingCell).toBeHidden();
  });
});

test.describe('Controlled Dataset E error state @controlled', () => {
  test.skip(configuredDataset !== 'E', 'Set DASHBOARD_DATASET=E and point credentials at the dashboard failure fixture');

  test('DASH_STATE_TC_002 keeps the dashboard shell usable when data fails', async ({ dashboardPage }) => {
    await dashboardPage.waitUntilLoaded();
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.summaryHeading).toBeVisible();
    await expect(dashboardPage.monitoringHeading).toBeVisible();
    await expect(dashboardPage.loadingCell).toBeHidden();
  });
});
