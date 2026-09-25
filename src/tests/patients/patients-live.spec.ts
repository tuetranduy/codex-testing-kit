import { test, expect } from '../../fixtures/auth.fixture';
import { patientAvatarPath, patientsLiveFixture } from '../../test-data/patients.data';

const livePatientsDataset = process.env.PATIENTS_DATASET === 'LIVE';

test.describe('Patients list and safe UI flows @patients @patients-live', () => {
  test.skip(!livePatientsDataset, 'Set PATIENTS_DATASET=LIVE to run read-only checks against the live baseline');

  test('KY_PAT_TC_001 shows the patient list and saved row fields', async ({ patientsPage }) => {
    await expect(patientsPage.heading).toBeVisible();
    await expect(patientsPage.footerSummary).toHaveText('Showing 3 out of 3');
    for (const patient of patientsLiveFixture) {
      const cells = patientsPage.patientRow(patient.name).getByRole('cell');
      await expect(cells.nth(0)).toContainText(patient.name);
      await expect(cells.nth(1)).toHaveText(patient.gender);
      await expect(cells.nth(2)).toHaveText(patient.dietStyle);
      await expect(cells.nth(3)).toHaveText(patient.email);
      await expect(cells.nth(4)).toHaveText(patient.carbs);
      await expect(cells.nth(5)).toHaveText(patient.protein);
      await expect(cells.nth(6)).toHaveText(patient.fat);
      await expect(cells.nth(7)).toHaveText(patient.calories);
      await expect(cells.nth(8)).toHaveText('Active');
    }
  });

  test('KY_PAT_TC_002 shows a zero-result search state', async ({ patientsPage }) => {
    await patientsPage.search('zzz-no-patient-20260925');
    await expect(patientsPage.footerSummary).toHaveText('Showing 0 out of 0');
    for (const name of ['Max Mustermann', 'Sophie', 'tue']) {
      await expect(patientsPage.patientRow(name)).toHaveCount(0);
    }
  });

  test('KY_PAT_TC_003 searches by full patient name', async ({ patientsPage }) => {
    await patientsPage.search('Sophie');
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
    await expect(patientsPage.table.getByRole('row')).toHaveCount(2);
  });

  test('KY_PAT_TC_004 searches by partial case-insensitive name', async ({ patientsPage }) => {
    await patientsPage.search('sOpH');
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
    await expect(patientsPage.table.getByRole('row')).toHaveCount(2);
  });

  test('KY_PAT_TC_005 searches by patient UID', async ({ patientsPage }) => {
    await patientsPage.search('K00002');
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
    await expect(patientsPage.table.getByRole('row')).toHaveCount(2);
  });

  test('KY_PAT_TC_006 clears search and restores the baseline', async ({ patientsPage }) => {
    await patientsPage.search('Sophie');
    await expect(patientsPage.table.getByRole('row')).toHaveCount(2);
    await patientsPage.clearSearch();
    await expect(patientsPage.footerSummary).toHaveText('Showing 3 out of 3');
    await expect.poll(() => patientsPage.patientNames()).toEqual(['Max Mustermann', 'Sophie', 'tue']);
  });

  test('KY_PAT_TC_007 filters by Vegan diet style', async ({ patientsPage }) => {
    await patientsPage.selectDietStyle('Vegan');
    await expect(patientsPage.dietStyleFilterButton).toHaveText('Diet Style (1)');
    await expect(patientsPage.table.getByRole('row')).toHaveCount(2);
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
  });

  test('KY_PAT_TC_008 clears the Diet Style filter', async ({ patientsPage }) => {
    await patientsPage.selectDietStyle('Vegan');
    await patientsPage.clearDietStyleFilter();
    await expect(patientsPage.dietStyleFilterButton).toHaveText('Diet Style');
    await expect(patientsPage.footerSummary).toHaveText('Showing 3 out of 3');
  });

  test('KY_PAT_TC_009 filters by Female gender', async ({ patientsPage }) => {
    await patientsPage.selectGender('Female');
    await expect(patientsPage.genderFilterButton).toHaveText('Gender (1)');
    await expect(patientsPage.table.getByRole('row')).toHaveCount(2);
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
  });

  test('KY_PAT_TC_010 combines search, diet, and gender filters', async ({ patientsPage }) => {
    await patientsPage.selectDietStyle('Vegan');
    await patientsPage.selectGender('Female');
    await patientsPage.search('Sophie');
    await expect(patientsPage.table.getByRole('row')).toHaveCount(2);
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
    await patientsPage.clearGenderFilter();
    await expect(patientsPage.dietStyleFilterButton).toHaveText('Diet Style (1)');
    await expect(patientsPage.searchInput).toHaveValue('Sophie');
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
  });

  test('KY_PAT_TC_011 sorts names in both directions', async ({ patientsPage }) => {
    await patientsPage.sortBy('Full Name');
    await expect.poll(() => patientsPage.patientNames()).toEqual(['Max Mustermann', 'Sophie', 'tue']);
    await patientsPage.sortBy('Full Name');
    await expect.poll(() => patientsPage.patientNames()).toEqual(['tue', 'Sophie', 'Max Mustermann']);
  });

  test('KY_PAT_TC_013 selects each supported page size', async ({ patientsPage }) => {
    await expect(patientsPage.rowsPerPage.locator('option')).toHaveText(['10', '20', '50']);
    for (const pageSize of ['20', '50', '10'] as const) {
      await patientsPage.selectRowsPerPage(pageSize);
      await expect(patientsPage.rowsPerPage).toHaveValue(pageSize);
      await expect(patientsPage.table.getByRole('row')).toHaveCount(4);
    }
  });

  test('KY_PAT_TC_024 allows only one Gender radio selection', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.genderMale.check();
    await expect(patientFormPage.genderMale).toBeChecked();
    await patientFormPage.genderFemale.check();
    await expect(patientFormPage.genderFemale).toBeChecked();
    await expect(patientFormPage.genderMale).not.toBeChecked();
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_026 uploads a JPEG profile image', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.photoInput.setInputFiles(patientAvatarPath('jpeg'));
    await expect(patientFormPage.photoPreview).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_027 uploads a PNG profile image', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.photoInput.setInputFiles(patientAvatarPath('png'));
    await expect(patientFormPage.photoPreview).toHaveAttribute('src', /^data:image\/png;base64,/);
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_028 rejects a PDF profile image', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.photoInput.setInputFiles({ name: 'qa-avatar.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\nQA fixture') });
    await expect(patientFormPage.photoPreview).toBeHidden();
    await expect(patientFormPage.photoUploadError).toBeVisible();
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_029 rejects a profile image larger than 5 MB', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.photoInput.setInputFiles({ name: 'qa-avatar-6mb.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
    await expect(patientFormPage.photoPreview).toBeHidden();
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_030 rejects an empty profile image', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.photoInput.setInputFiles({ name: 'qa-avatar-empty.png', mimeType: 'image/png', buffer: Buffer.alloc(0) });
    await expect.poll(async () => await patientFormPage.photoPreview.isVisible() || await patientFormPage.photoUploadError.isVisible(), { timeout: 3000 }).toBeTruthy();
    await expect(patientFormPage.photoPreview).toBeHidden();
    await expect(patientFormPage.photoUploadError).toBeVisible();
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_034 switches between Metric and Imperial units', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.metricButton.click();
    await expect(patientFormPage.metricHeightField()).toBeVisible();
    await expect(patientFormPage.page.getByPlaceholder('e.g. 72', { exact: true })).toBeVisible();
    await patientFormPage.metricHeightField().fill('175');
    await patientFormPage.imperialButton.click();
    await expect(patientFormPage.imperialHeightFeetField()).toBeVisible();
    await expect(patientFormPage.imperialHeightInchesField()).toBeVisible();
    await expect(patientFormPage.page.getByPlaceholder('e.g. 159', { exact: true })).toBeVisible();
    await patientFormPage.metricButton.click();
    await expect(patientFormPage.metricHeightField()).toBeVisible();
    await patientFormPage.cancelButton.click();
  });

  for (const [tc, label, placeholder] of [
    ['037', 'Age', 'e.g. 23'],
    ['040', 'Height (cm)', 'e.g. 175'],
    ['043', 'Weight (kg)', 'e.g. 72'],
    ['046', 'Goal weight (kg)', 'e.g. 68'],
  ] as const) {
    test(`KY_PAT_TC_${tc} blocks alphabetic input for ${label}`, async ({ patientFormPage }) => {
      await patientFormPage.openNew();
      const field = patientFormPage.page.getByPlaceholder(placeholder, { exact: true });
      await field.pressSequentially('abc');
      await expect(field).toHaveValue('');
      await patientFormPage.cancelButton.click();
    });
  }

  test('KY_PAT_TC_049 blocks alphabetic Imperial feet input', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.imperialButton.click();
    await patientFormPage.imperialHeightFeetField().pressSequentially('abc');
    await expect(patientFormPage.imperialHeightFeetField()).toHaveValue('');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_052 blocks alphabetic Imperial inches input', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.imperialButton.click();
    await patientFormPage.imperialHeightInchesField().pressSequentially('abc');
    await expect(patientFormPage.imperialHeightInchesField()).toHaveValue('');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_055 blocks alphabetic Imperial weight input', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.imperialButton.click();
    const field = patientFormPage.page.getByPlaceholder('e.g. 159', { exact: true });
    await field.pressSequentially('abc');
    await expect(field).toHaveValue('');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_058 blocks alphabetic Imperial goal weight input', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.imperialButton.click();
    const field = patientFormPage.page.getByPlaceholder('e.g. 145', { exact: true });
    await field.pressSequentially('abc');
    await expect(field).toHaveValue('');
    await patientFormPage.cancelButton.click();
  });

  for (const [tc, label] of [
    ['063', 'Calories (kcal)'],
    ['066', 'Carbs (g)'],
    ['069', 'Protein (g)'],
    ['072', 'Fat (g)'],
  ] as const) {
    test(`KY_PAT_TC_${tc} blocks alphabetic input for ${label}`, async ({ patientFormPage }) => {
      await patientFormPage.openNew();
      const field = patientFormPage.numericField(label);
      await field.pressSequentially('abc');
      await expect(field).toHaveValue('');
      await patientFormPage.cancelButton.click();
    });
  }

  test('KY_PAT_TC_059 Auto disables the four manual target fields', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.autoToggle.click();
    for (const field of ['Calories (kcal)', 'Carbs (g)', 'Protein (g)', 'Fat (g)']) {
      await expect(patientFormPage.numericField(field)).toBeDisabled();
    }
    await expect(patientFormPage.page.getByText('Nutritional targets auto calculated using height, weight, activity level and medical conditions.', { exact: true })).toBeVisible();
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_060 turning Auto off restores manual target entry', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.autoToggle.click();
    await patientFormPage.autoToggle.click();
    await expect(patientFormPage.numericField('Calories (kcal)')).toBeEnabled();
    await patientFormPage.numericField('Calories (kcal)').fill('2200');
    await expect(patientFormPage.numericField('Calories (kcal)')).toHaveValue('2200');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_073 Daily Activity defaults to Select level', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await expect(patientFormPage.activitySelect).toHaveValue('');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_075 changes Daily Activity selection', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.activitySelect.selectOption({ label: 'Sedentary (little or no exercise)' });
    await expect(patientFormPage.activitySelect).toHaveValue('sedentary');
    await patientFormPage.activitySelect.selectOption({ label: 'Moderately Active (moderate exercise 3-5 days/week)' });
    await expect(patientFormPage.activitySelect).toHaveValue('moderately');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_076 Diet Style defaults to All', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await expect(patientFormPage.dietStyleSelect).toHaveValue('everything');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_078 changes Diet Style selection', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.dietStyleSelect.selectOption({ label: 'Vegetarian' });
    await expect(patientFormPage.dietStyleSelect).toHaveValue('vegetarian');
    await patientFormPage.dietStyleSelect.selectOption({ label: 'All' });
    await expect(patientFormPage.dietStyleSelect).toHaveValue('everything');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_079 toggles a Goal selection', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    const goal = patientFormPage.page.getByRole('button', { name: 'Feel better', exact: true });
    const initialClass = await goal.getAttribute('class');
    await goal.click();
    await expect.poll(() => goal.getAttribute('class')).not.toBe(initialClass);
    await goal.click();
    await expect(goal).toHaveAttribute('class', initialClass ?? '');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_082 toggles a Medical Condition selection', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    const indicator = patientFormPage.medicalConditionIndicator('High blood pressure');
    const initialClass = await indicator.getAttribute('class');
    await patientFormPage.selectMedicalCondition('High blood pressure');
    await expect.poll(() => indicator.getAttribute('class')).not.toBe(initialClass);
    await patientFormPage.selectMedicalCondition('High blood pressure');
    await expect(indicator).toHaveAttribute('class', initialClass ?? '');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_085 selects Other medical condition', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    const other = patientFormPage.page.getByText('Other (specify)', { exact: true });
    const indicator = patientFormPage.medicalConditionIndicator('Other (specify)');
    const initialClass = await indicator.getAttribute('class');
    await indicator.click();
    await expect.poll(() => indicator.getAttribute('class')).not.toBe(initialClass);
    await expect(other).toBeVisible();
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_086 toggles an Allergy selection', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    const allergy = patientFormPage.page.getByRole('button', { name: 'Tree nuts', exact: true });
    const initialClass = await allergy.getAttribute('class');
    await allergy.click();
    await expect.poll(() => allergy.getAttribute('class')).not.toBe(initialClass);
    await allergy.click();
    await expect(allergy).toHaveAttribute('class', initialClass ?? '');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_089 opens the specified allergy field', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.allergyOtherButton.click();
    await expect(patientFormPage.page.getByText('Specify Allergy*', { exact: true })).toBeVisible();
    await expect(patientFormPage.specifyAllergyInput).toBeVisible();
    await expect(patientFormPage.specifyAllergyInput).toHaveValue('');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_091 keeps whitespace visible in the specified Allergy field', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.allergyOtherButton.click();
    await patientFormPage.specifyAllergyInput.fill('   ');
    await expect(patientFormPage.specifyAllergyInput).toHaveValue('   ');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_092 accepts text in Foods to Avoid search without selecting data', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.foodsToAvoidSearch.fill('egg');
    await expect(patientFormPage.foodsToAvoidSearch).toHaveValue('egg');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_095 does not add a food for a no-match query', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.foodsToAvoidSearch.fill('zzzfood999');
    await expect(patientFormPage.foodsToAvoidSearch).toHaveValue('zzzfood999');
    await expect(patientFormPage.page.getByText('zzzfood999', { exact: true })).toHaveCount(0);
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_096 clears Foods to Avoid search text', async ({ patientFormPage }) => {
    await patientFormPage.openNew();
    await patientFormPage.foodsToAvoidSearch.fill('egg');
    await patientFormPage.foodsToAvoidSearch.clear();
    await expect(patientFormPage.foodsToAvoidSearch).toHaveValue('');
    await patientFormPage.cancelButton.click();
  });

  test('KY_PAT_TC_107 disables note Save when the note is empty', async ({ patientsPage, patientDetailPage }) => {
    await patientsPage.openDetails('Sophie');
    await patientDetailPage.startAddNote();
    await expect(patientDetailPage.noteSaveButton).toBeDisabled();
    await patientDetailPage.noteCancelButton.click();
  });

  test('KY_PAT_TC_108 cancels a draft note without adding it', async ({ patientsPage, patientDetailPage }) => {
    await patientsPage.openDetails('Sophie');
    await patientDetailPage.startAddNote();
    await patientDetailPage.noteInput.fill('Draft care note');
    await expect(patientDetailPage.noteSaveButton).toBeEnabled();
    await patientDetailPage.noteCancelButton.click();
    await expect(patientDetailPage.page.getByText('Draft care note', { exact: true })).toHaveCount(0);
  });

  test('KY_PAT_TC_111 cancels patient removal', async ({ patientsPage }) => {
    await patientsPage.cancelRemoval('Sophie');
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
  });

  test('KY_PAT_TC_099 shows patient identifiers and saved detail fields', async ({ patientsPage, patientDetailPage, page }) => {
    await patientsPage.openDetails('Sophie');
    await expect(page.getByText('#K00002', { exact: true }).first()).toBeVisible();
    await expect(patientDetailPage.heading('Sophie')).toBeVisible();
    await expect(patientDetailPage.valueFor('Gender')).toContainText('Female');
    await expect(patientDetailPage.valueFor('Calories')).toContainText('2160kcal');
    await expect(patientDetailPage.valueFor('Carbohydrates')).toContainText('20g');
    await expect(patientDetailPage.valueFor('Protein')).toContainText('135g');
    await expect(patientDetailPage.valueFor('Fat')).toContainText('168g');
    await expect(page.getByRole('heading', { name: 'Notes', exact: true })).toBeVisible();
  });

  test('KY_PAT_TC_100 closes patient details and keeps the list available', async ({ patientsPage, patientDetailPage }) => {
    await patientsPage.openDetails('Sophie');
    await patientDetailPage.close('#K00002');
    await expect(patientDetailPage.heading('Sophie')).toBeHidden();
    await expect(patientsPage.patientRow('Sophie')).toBeVisible();
  });

  test('KY_PAT_TC_113 opens the Meal Plan overview from selected patient details', async ({ patientsPage, patientDetailPage }) => {
    await patientsPage.openDetails('Sophie');
    await patientDetailPage.mealPlanButton.click();
    await expect(patientDetailPage.mealPlanOverviewHeading).toBeVisible();
  });

  test('KY_PAT_TC_114 opens the selected patient Lab Reports area', async ({ patientsPage, patientDetailPage }) => {
    await patientsPage.openDetails('Sophie');
    await patientDetailPage.labReportsButton.click();
    await expect(patientDetailPage.labReportTitle).toBeVisible();
    await expect(patientDetailPage.labReportPatientHeading('Sophie')).toBeVisible();
  });

  test('KY_PAT_TC_115 opens Progress from selected patient details', async ({ patientsPage, patientDetailPage, page, progressPage }) => {
    await patientsPage.openDetails('Sophie');
    await patientDetailPage.viewProgressButton.click();
    await expect(page).toHaveURL(/\/nutritionist\/clients\/[^/]+\/progress\/?$/);
    await expect(progressPage.heading).toBeVisible();
    await expect(progressPage.patientLabel).toHaveText('Progress for Sophie');
  });

  test('KY_PAT_TC_116 opens Meal Plan from the selected row action', async ({ patientsPage, page, mealPlanPage }) => {
    await patientsPage.patientRow('Sophie').getByRole('button', { name: 'Meal Plan', exact: true }).click();
    await expect(page).toHaveURL(/\/nutritionist\/clients\/[^/]+\/meal-plan\/?$/);
    await expect(mealPlanPage.heading).toBeVisible();
  });

  test('KY_PAT_TC_117 exposes Send email for the selected patient', async ({ patientsPage, page }) => {
    await patientsPage.openRowActions('Sophie');
    const sendEmail = page.getByRole('button', { name: 'Send email', exact: true });
    await expect(sendEmail).toBeVisible();
    await expect(sendEmail).toBeEnabled();
    await expect(patientsPage.patientRow('Sophie')).toContainText('sophie-reyer@t-online.de');
  });
});
