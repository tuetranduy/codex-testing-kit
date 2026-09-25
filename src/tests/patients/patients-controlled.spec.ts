import { test, expect } from '../../fixtures/auth.fixture';
import {
  patientsControlledFixtureB,
  patientsControlledFixtureCPatientNames,
} from '../../test-data/patients.data';

const dataset = process.env.PATIENTS_DATASET;

test.describe('Patients controlled sorting fixture @patients @controlled', () => {
  test.skip(dataset !== 'B', 'Set PATIENTS_DATASET=B and use the three-patient sorting fixture');

  test('KY_PAT_TC_012 sorts nutrient columns in both directions', async ({ patientsPage }) => {
    const expectedAscending = patientsControlledFixtureB.map(({ name }) => name);
    const expectedDescending = [...expectedAscending].reverse();

    for (const column of ['Carbohydrates', 'Protein', 'Fat', 'Cal']) {
      await patientsPage.sortBy(column);
      await expect.poll(() => patientsPage.patientNames()).toEqual(expectedAscending);
      await patientsPage.sortBy(column);
      await expect.poll(() => patientsPage.patientNames()).toEqual(expectedDescending);
    }
  });
});

test.describe('Patients controlled pagination fixture @patients @controlled', () => {
  test.skip(dataset !== 'C', 'Set PATIENTS_DATASET=C and use the 21-patient pagination fixture');

  test('KY_PAT_TC_014 navigates forward and back across three pages', async ({ patientsPage }) => {
    await patientsPage.selectRowsPerPage('10');
    await expect(patientsPage.footerSummary).toHaveText('Showing 10 out of 21');
    await expect.poll(() => patientsPage.patientNames()).toEqual(patientsControlledFixtureCPatientNames.slice(0, 10));

    await patientsPage.pageNumber(2).click();
    await expect(patientsPage.footerSummary).toHaveText('Showing 10 out of 21');
    await expect.poll(() => patientsPage.patientNames()).toEqual(patientsControlledFixtureCPatientNames.slice(10, 20));

    await patientsPage.pageNumber(3).click();
    await expect(patientsPage.footerSummary).toHaveText('Showing 1 out of 21');
    await expect.poll(() => patientsPage.patientNames()).toEqual(patientsControlledFixtureCPatientNames.slice(20));
    await expect(patientsPage.nextPageButton).toBeDisabled();

    await patientsPage.pageNumber(2).click();
    await expect.poll(() => patientsPage.patientNames()).toEqual(patientsControlledFixtureCPatientNames.slice(10, 20));
  });
});
