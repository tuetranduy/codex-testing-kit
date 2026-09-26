import { test, expect } from '../../fixtures/auth.fixture';

test.describe('Patients live pagination @patients', () => {
  test('KY_PAT_TC_014 keeps the current page within live result boundaries', async ({ patientsPage, patientsApi }) => {
    const count = (await patientsApi.list()).length;
    await patientsPage.selectRowsPerPage('10');
    await expect(patientsPage.footerSummary).toHaveText(`Showing ${count} out of ${count}`);
    await expect(patientsPage.table.getByRole('row')).toHaveCount(count + 1);
    await expect(patientsPage.nextPageButton).toBeDisabled();
    await expect(patientsPage.previousPageButton).toBeDisabled();
  });
});
