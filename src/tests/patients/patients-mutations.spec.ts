import { test, expect } from '../../fixtures/auth.fixture';
import { patientIdentity } from '../../test-data/patients.data';

const isolatedMutationFixture = process.env.PATIENTS_DATASET === 'ISOLATED'
  && process.env.ALLOW_PATIENT_MUTATIONS === 'true';

test.describe('Patients isolated account workflows @patients @mutations', () => {
  test.skip(
    !isolatedMutationFixture,
    'Use only an isolated QA account with PATIENTS_DATASET=ISOLATED and ALLOW_PATIENT_MUTATIONS=true',
  );

  test.afterEach(async ({ patientsPage, testIdentity }) => {
    await patientsPage.removeIfPresent(testIdentity.email);
  });

  test('KY_PAT_TC_015 generates a read-only UID when a patient is created', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity, page }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await expect(patientFormPage.userIdInput).toBeDisabled();
    await expect(patientFormPage.userIdInput).toHaveAttribute('placeholder', 'Auto-generated');
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(page.getByText(/^#K\d+$/).first()).toBeVisible();
    await expect(patientDetailPage.heading(patient.name)).toBeVisible();
  });

  test('KY_PAT_TC_016 creates a patient with a normal Name', async ({ patientsPage, patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await expect(patientsPage.patientRow(patient.email).getByRole('cell').first()).toContainText(patient.name);
  });

  test('KY_PAT_TC_017 rejects a blank Name', async ({ patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.nameInput.clear();
    await patientFormPage.saveUserButton.click();
    await expect(patientFormPage.validationMessage).toHaveText('Name is required');
    await expect(patientFormPage.heading).toBeVisible();
  });

  test('KY_PAT_TC_018 rejects a whitespace-only Name', async ({ patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.nameInput.fill('   ');
    await patientFormPage.saveUserButton.click();
    await expect(patientFormPage.validationMessage).toHaveText('Name is required');
    await expect(patientFormPage.heading).toBeVisible();
  });

  test('KY_PAT_TC_019 preserves Vietnamese characters in the saved Name', async ({ patientsPage, patientFormPage, testIdentity }) => {
    const identity = patientIdentity(testIdentity.email);
    const patient = { ...identity, name: `Nguyễn Thị Ánh ${identity.name.slice(-6)}` };
    await createPatient(patientFormPage, patientsPage, patient);
    await expect(patientsPage.patientRow(patient.email).getByRole('cell').first()).toContainText(patient.name);
  });

  test('KY_PAT_TC_020 creates a patient with a valid Email', async ({ patientsPage, patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await expect(patientsPage.patientRow(patient.email).getByRole('cell').nth(3)).toHaveText(patient.email);
  });

  test('KY_PAT_TC_021 rejects a blank Email', async ({ patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.emailInput.clear();
    await patientFormPage.saveUserButton.click();
    await expect(patientFormPage.validationMessage).toHaveText('Email is required');
    await expect(patientFormPage.heading).toBeVisible();
  });

  for (const [tc, email] of [
    ['022', 'patient.example.test'],
    ['023', 'patient@'],
  ] as const) {
    test(`KY_PAT_TC_${tc} rejects malformed Email ${email}`, async ({ patientFormPage, testIdentity }) => {
      const patient = patientIdentity(testIdentity.email);
      await patientFormPage.openNew();
      await patientFormPage.fillRequiredFields(patient.name, patient.email);
      await patientFormPage.emailInput.fill(email);
      await patientFormPage.saveUserButton.click();
      await expect(patientFormPage.validationMessage).toHaveText('Invalid email format');
      await expect(patientFormPage.heading).toBeVisible();
    });
  }

  test('KY_PAT_TC_025 creates a patient with Gender left unselected', async ({ patientsPage, patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await expect(patientFormPage.genderMale).not.toBeChecked();
    await expect(patientFormPage.genderFemale).not.toBeChecked();
    await savePatient(patientFormPage, patientsPage, patient);
    await expect(patientsPage.patientRow(patient.email).getByRole('cell').nth(1)).toHaveText('Unknown');
  });

  test('KY_PAT_TC_031 saves multiline internal Notes', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    const note = 'Line one for care planning\nLine two for the follow-up';
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.notesInput.fill(note);
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.openEdit();
    await expect(patientFormPage.notesInput).toHaveValue(note);
  });

  test('KY_PAT_TC_032 saves with Notes left empty', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.openEdit();
    await expect(patientFormPage.notesInput).toHaveValue('');
  });

  test('KY_PAT_TC_033 does not save Notes cleared before submission', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.notesInput.fill('Draft note that should be cleared');
    await patientFormPage.notesInput.clear();
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.openEdit();
    await expect(patientFormPage.notesInput).toHaveValue('');
  });

  test('KY_PAT_TC_035 accepts a representative Age value', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.measurementField('Age').fill('34');
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.openEdit();
    await expect(patientFormPage.measurementField('Age')).toHaveValue('34');
  });

  for (const scenario of [
    { id: '038', label: 'Height (cm)', value: '175', unit: 'metric' },
    { id: '041', label: 'Weight (kg)', value: '72', unit: 'metric' },
    { id: '044', label: 'Goal weight (kg)', value: '68', unit: 'metric' },
    { id: '047', label: 'Height (ft)', value: '5', unit: 'imperial-feet' },
    { id: '050', label: 'Height (in)', value: '9', unit: 'imperial-inches' },
    { id: '053', label: 'Weight (lbs)', value: '159', unit: 'imperial-weight' },
    { id: '056', label: 'Goal weight (lbs)', value: '145', unit: 'imperial-goal' },
  ] as const) {
    test(`KY_PAT_TC_${scenario.id} saves ${scenario.label}`, async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
      const patient = patientIdentity(testIdentity.email);
      await patientFormPage.openNew();
      await patientFormPage.fillRequiredFields(patient.name, patient.email);
      if (scenario.unit === 'metric') await patientFormPage.metricButton.click();
      if (scenario.unit.startsWith('imperial')) await patientFormPage.imperialButton.click();

      const field = scenario.unit === 'imperial-feet'
        ? patientFormPage.imperialHeightFeetField()
        : scenario.unit === 'imperial-inches'
          ? patientFormPage.imperialHeightInchesField()
          : patientFormPage.measurementField(scenario.label as 'Weight (lbs)' | 'Goal weight (lbs)' | 'Height (cm)' | 'Weight (kg)' | 'Goal weight (kg)');
      await field.fill(scenario.value);
      await savePatient(patientFormPage, patientsPage, patient);
      await patientsPage.openDetails(patient.email);
      await patientDetailPage.openEdit();
      if (scenario.unit.startsWith('imperial')) await patientFormPage.imperialButton.click();
      await expect(field).toHaveValue(scenario.value);
    });
  }

  const negativeMeasurementCases = [
    { id: '036', label: 'Age', unit: 'none' },
    { id: '039', label: 'Height (cm)', unit: 'metric' },
    { id: '042', label: 'Weight (kg)', unit: 'metric' },
    { id: '045', label: 'Goal weight (kg)', unit: 'metric' },
    { id: '048', label: 'Height (ft)', unit: 'imperial-feet' },
    { id: '051', label: 'Height (in)', unit: 'imperial-inches' },
    { id: '054', label: 'Weight (lbs)', unit: 'imperial-weight' },
    { id: '057', label: 'Goal weight (lbs)', unit: 'imperial-goal' },
  ] as const;

  for (const scenario of negativeMeasurementCases) {
    test(`KY_PAT_TC_${scenario.id} rejects negative ${scenario.label}`, async ({ patientFormPage, testIdentity }) => {
      const patient = patientIdentity(testIdentity.email);
      await patientFormPage.openNew();
      await patientFormPage.fillRequiredFields(patient.name, patient.email);
      if (scenario.unit === 'metric') await patientFormPage.metricButton.click();
      if (scenario.unit.startsWith('imperial')) await patientFormPage.imperialButton.click();
      const field = scenario.unit === 'imperial-feet'
        ? patientFormPage.imperialHeightFeetField()
        : scenario.unit === 'imperial-inches'
          ? patientFormPage.imperialHeightInchesField()
          : patientFormPage.measurementField(scenario.label as 'Age' | 'Height (cm)' | 'Weight (kg)' | 'Goal weight (kg)' | 'Weight (lbs)' | 'Goal weight (lbs)');
      await field.fill('-1');
      await patientFormPage.saveUserButton.click();
      await expect(patientFormPage.heading).toBeVisible();
    });
  }

  for (const scenario of [
    { id: '061', label: 'Calories (kcal)', value: '2200' },
    { id: '064', label: 'Carbs (g)', value: '100' },
    { id: '067', label: 'Protein (g)', value: '120' },
    { id: '070', label: 'Fat (g)', value: '65' },
  ]) {
    test(`KY_PAT_TC_${scenario.id} saves manual ${scenario.label}`, async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
      const patient = patientIdentity(testIdentity.email);
      await patientFormPage.openNew();
      await patientFormPage.fillRequiredFields(patient.name, patient.email);
      const field = patientFormPage.numericField(scenario.label);
      if (await field.isDisabled()) await patientFormPage.autoToggle.click();
      await field.fill(scenario.value);
      await savePatient(patientFormPage, patientsPage, patient);
      await patientsPage.openDetails(patient.email);
      await patientDetailPage.openEdit();
      await expect(patientFormPage.numericField(scenario.label)).toHaveValue(scenario.value);
    });
  }

  for (const scenario of [
    { id: '062', label: 'Calories (kcal)' },
    { id: '065', label: 'Carbs (g)' },
    { id: '068', label: 'Protein (g)' },
    { id: '071', label: 'Fat (g)' },
  ]) {
    test(`KY_PAT_TC_${scenario.id} rejects negative ${scenario.label}`, async ({ patientFormPage, testIdentity }) => {
      const patient = patientIdentity(testIdentity.email);
      await patientFormPage.openNew();
      await patientFormPage.fillRequiredFields(patient.name, patient.email);
      const field = patientFormPage.numericField(scenario.label);
      if (await field.isDisabled()) await patientFormPage.autoToggle.click();
      await field.fill('-1');
      await patientFormPage.saveUserButton.click();
      await expect(patientFormPage.heading).toBeVisible();
    });
  }

  test('KY_PAT_TC_074 saves Daily Activity', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.activitySelect.selectOption({ label: 'Very Active (hard exercise 6-7 days/week)' });
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(patientDetailPage.valueFor('Daily Activity')).toContainText('Very Active');
  });

  test('KY_PAT_TC_077 saves Vegan Diet Style', async ({ patientsPage, patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.dietStyleSelect.selectOption({ label: 'Vegan' });
    await savePatient(patientFormPage, patientsPage, patient);
    await expect(patientsPage.patientRow(patient.email).getByRole('cell').nth(2)).toHaveText('Vegan');
  });

  test('KY_PAT_TC_080 saves a Goal selection', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.selectGoal('Feel better');
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(patientDetailPage.valueFor('Goal')).toContainText('Feel better');
  });

  test('KY_PAT_TC_081 allows Goal to remain unselected', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(patientDetailPage.valueFor('Goal')).toContainText('None');
  });

  test('KY_PAT_TC_083 saves a Medical Condition', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.selectMedicalCondition('High blood pressure');
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(patientDetailPage.valueFor('Medical Conditions')).toContainText('High blood pressure');
  });

  test('KY_PAT_TC_084 allows Medical Conditions to remain empty', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(patientDetailPage.valueFor('Medical Conditions')).toContainText('None');
  });

  test('KY_PAT_TC_087 saves an Allergy selection', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.selectAllergy('Tree nuts');
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(patientDetailPage.valueFor('Allergies')).toContainText('Tree nuts');
  });

  test('KY_PAT_TC_088 allows Allergies to remain empty', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(patientDetailPage.valueFor('Allergies')).toContainText('None');
  });

  test('KY_PAT_TC_089 saves a specified Allergy', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.allergyOtherButton.click();
    await patientFormPage.specifyAllergyInput.fill('Latex');
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await expect(patientDetailPage.valueFor('Allergies')).toContainText('Latex');
  });

  for (const [tc, value] of [
    ['090', ''],
    ['091', '   '],
  ] as const) {
    test(`KY_PAT_TC_${tc} rejects a blank or whitespace specified Allergy`, async ({ patientFormPage, testIdentity }) => {
      const patient = patientIdentity(testIdentity.email);
      await patientFormPage.openNew();
      await patientFormPage.fillRequiredFields(patient.name, patient.email);
      await patientFormPage.allergyOtherButton.click();
      await patientFormPage.specifyAllergyInput.fill(value);
      await patientFormPage.saveUserButton.click();
      await expect(patientFormPage.heading).toBeVisible();
    });
  }

  test('KY_PAT_TC_097 creates a minimally valid patient', async ({ patientsPage, patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await expect(patientsPage.patientRow(patient.email)).toHaveCount(1);
  });

  test('KY_PAT_TC_098 cancels a New Patient draft without creating a row', async ({ patientsPage, patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.cancelButton.click();
    await patientsPage.search(patient.email);
    await expect(patientsPage.patientRow(patient.email)).toHaveCount(0);
  });

  test('KY_PAT_TC_101 preloads the saved profile for editing', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await patientFormPage.openNew();
    await patientFormPage.fillRequiredFields(patient.name, patient.email);
    await patientFormPage.genderFemale.check();
    await patientFormPage.metricButton.click();
    await patientFormPage.measurementField('Height (cm)').fill('175');
    await patientFormPage.measurementField('Weight (kg)').fill('72');
    await patientFormPage.measurementField('Goal weight (kg)').fill('68');
    await patientFormPage.activitySelect.selectOption({ label: 'Very Active (hard exercise 6-7 days/week)' });
    await patientFormPage.dietStyleSelect.selectOption({ label: 'Vegan' });
    await patientFormPage.selectGoal('Feel better');
    await savePatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.openEdit();
    await expect(patientFormPage.nameInput).toHaveValue(patient.name);
    await expect(patientFormPage.emailInput).toHaveValue(patient.email);
    await expect(patientFormPage.genderFemale).toBeChecked();
    await expect(patientFormPage.activitySelect).toHaveValue('very');
    await expect(patientFormPage.dietStyleSelect).toHaveValue('vegan');
    await expect(patientFormPage.measurementField('Height (cm)')).toHaveValue('175');
    await expect(patientFormPage.measurementField('Weight (kg)')).toHaveValue('72');
    await expect(patientFormPage.measurementField('Goal weight (kg)')).toHaveValue('68');
  });

  test('KY_PAT_TC_102 keeps UID and Email read-only when editing', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity, page }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    const uid = await page.getByText(/^#K\d+$/).first().innerText();
    await patientDetailPage.openEdit();
    await expect(patientFormPage.userIdInput).toBeDisabled();
    await expect(patientFormPage.userIdInput).toHaveValue(uid.replace('#', ''));
    await expect(patientFormPage.emailInput).toBeDisabled();
    await expect(patientFormPage.emailInput).toHaveValue(patient.email);
  });

  test('KY_PAT_TC_103 saves an updated Name', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    const updatedName = `${patient.name} Updated`;
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.openEdit();
    await patientFormPage.nameInput.fill(updatedName);
    await patientFormPage.saveChangesButton.click();
    await expect(patientFormPage.heading).toBeHidden();
    await patientsPage.open();
    await patientsPage.search(patient.email);
    await expect(patientsPage.patientRow(patient.email).getByRole('cell').first()).toContainText(updatedName);
  });

  test('KY_PAT_TC_104 cancels an edit without changing the saved Name', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.openEdit();
    await patientFormPage.nameInput.fill(`${patient.name} Draft`);
    await patientFormPage.cancelButton.click();
    await expect(patientDetailPage.heading(patient.name)).toBeVisible();
    await expect(patientsPage.patientRow(patient.email).getByRole('cell').first()).toContainText(patient.name);
  });

  test('KY_PAT_TC_105 rejects a blank edited Name', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.openEdit();
    await patientFormPage.nameInput.clear();
    await patientFormPage.saveChangesButton.click();
    await expect(patientFormPage.validationMessage).toHaveText('Name is required');
    await expect(patientFormPage.heading).toBeVisible();
  });

  test('KY_PAT_TC_106 adds an internal note to the selected patient', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    const note = `Care note ${patient.name}`;
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.startAddNote();
    await patientDetailPage.noteInput.fill(note);
    await expect(patientDetailPage.noteSaveButton).toBeEnabled();
    await patientDetailPage.noteSaveButton.click();
    await expect(patientsPage.page.getByText(note, { exact: true })).toBeVisible();
  });

  test('KY_PAT_TC_109 edits an existing internal note without duplicating it', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    const note = `Care note ${patient.name}`;
    const revisedNote = `Updated care note ${patient.name}`;
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.startAddNote();
    await patientDetailPage.noteInput.fill(note);
    await patientDetailPage.noteSaveButton.click();
    await expect(patientsPage.page.getByText(note, { exact: true })).toBeVisible();
    await patientDetailPage.noteActions(note).click();
    await patientDetailPage.editNoteButton.click();
    await patientDetailPage.noteInput.fill(revisedNote);
    await patientDetailPage.noteSaveButton.click();
    await expect(patientsPage.page.getByText(revisedNote, { exact: true })).toBeVisible();
    await expect(patientsPage.page.getByText(note, { exact: true })).toHaveCount(0);
  });

  test('KY_PAT_TC_110 removes an existing internal note', async ({ patientsPage, patientFormPage, patientDetailPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    const note = `Care note ${patient.name}`;
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.openDetails(patient.email);
    await patientDetailPage.startAddNote();
    await patientDetailPage.noteInput.fill(note);
    await patientDetailPage.noteSaveButton.click();
    await expect(patientsPage.page.getByText(note, { exact: true })).toBeVisible();
    await patientDetailPage.noteActions(note).click();
    await patientDetailPage.deleteNoteButton.click();
    await expect(patientsPage.page.getByText(note, { exact: true })).toHaveCount(0);
  });

  test('KY_PAT_TC_112 removes the isolated patient after explicit confirmation', async ({ patientsPage, patientFormPage, testIdentity }) => {
    const patient = patientIdentity(testIdentity.email);
    await createPatient(patientFormPage, patientsPage, patient);
    await patientsPage.removePatient(patient.email);
    await expect(patientsPage.patientRow(patient.email)).toHaveCount(0);
  });
});

async function createPatient(
  form: import('../../pages/patient-form.page').PatientFormPage,
  patients: import('../../pages/patients.page').PatientsPage,
  patient: { name: string; email: string },
): Promise<void> {
  await form.openNew();
  await form.fillRequiredFields(patient.name, patient.email);
  await savePatient(form, patients, patient);
}

async function savePatient(
  form: import('../../pages/patient-form.page').PatientFormPage,
  patients: import('../../pages/patients.page').PatientsPage,
  patient: { name: string; email: string },
): Promise<void> {
  await form.saveUserButton.click();
  await expect(form.heading).toBeHidden();
  await patients.open();
  await patients.search(patient.email);
  await expect(patients.patientRow(patient.email)).toBeVisible();
}
