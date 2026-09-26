import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class PatientFormPage extends BasePage {
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly userIdInput: Locator;
  readonly editUserIdInput: Locator;
  readonly editEmailInput: Locator;
  readonly emailControl: Locator;
  readonly genderMale: Locator;
  readonly genderFemale: Locator;
  readonly metricButton: Locator;
  readonly imperialButton: Locator;
  readonly notesInput: Locator;
  readonly photoInput: Locator;
  readonly photoPreview: Locator;
  readonly photoUploadError: Locator;
  readonly autoToggle: Locator;
  readonly activitySelect: Locator;
  readonly dietStyleSelect: Locator;
  readonly allergyOtherButton: Locator;
  readonly specifyAllergyInput: Locator;
  readonly foodsToAvoidSearch: Locator;
  readonly saveUserButton: Locator;
  readonly saveChangesButton: Locator;
  readonly cancelButton: Locator;
  readonly validationMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: /^(New|Edit) Patient$/ });
    this.nameInput = page.getByPlaceholder('Full Name', { exact: true });
    this.emailInput = page.getByPlaceholder('Email', { exact: true });
    this.userIdInput = page.getByPlaceholder('Auto-generated', { exact: true });
    this.editUserIdInput = page.getByText('User ID', { exact: true }).locator('..').getByRole('textbox');
    this.editEmailInput = page.getByText('Email', { exact: true }).locator('..').getByRole('textbox');
    this.emailControl = page.locator('input[type="email"]');
    this.genderMale = page.getByRole('radio', { name: 'Male', exact: true });
    this.genderFemale = page.getByRole('radio', { name: 'Female', exact: true });
    this.metricButton = page.getByRole('button', { name: 'Metric', exact: true });
    this.imperialButton = page.getByRole('button', { name: 'Imperial', exact: true });
    this.notesInput = page.getByPlaceholder('Internal notes for care planning. Not visible to the user.', { exact: true });
    this.photoInput = page.locator('input[type="file"][accept="image/jpeg,image/png"]');
    this.photoPreview = page.getByRole('img', { name: 'Profile', exact: true });
    this.photoUploadError = page.getByRole('alert').filter({ hasText: /image|file|jpeg|png|size|unsupported/i });
    this.autoToggle = page.getByRole('button', { name: 'Auto', exact: true });
    this.activitySelect = page.getByRole('combobox').nth(0);
    this.dietStyleSelect = page.getByRole('combobox').nth(1);
    this.allergyOtherButton = page.getByRole('button', { name: 'Others (Specify)', exact: true });
    this.specifyAllergyInput = page.getByPlaceholder('Please specify your allergy...', { exact: true });
    this.foodsToAvoidSearch = page.getByPlaceholder('Search...', { exact: true });
    this.saveUserButton = page.getByRole('button', { name: 'Save User', exact: true });
    this.saveChangesButton = page.getByRole('button', { name: 'Save Changes', exact: true });
    this.cancelButton = page.getByRole('button', { name: 'Cancel', exact: true });
    this.validationMessage = page.getByText(/^(Name is required|Email is required|Invalid email format)$/);
  }

  async openNew(): Promise<void> {
    await this.navigate('/nutritionist/clients/new');
    await this.heading.waitFor({ state: 'visible' });
  }

  async openEdit(id: string): Promise<void> {
    await this.navigate(`/nutritionist/clients/${encodeURIComponent(id)}/edit`);
    await this.page.getByRole('heading', { name: 'Edit Patient', exact: true }).waitFor({ state: 'visible' });
  }

  numericField(label: string): Locator {
    return this.page.getByText(label, { exact: true }).locator('..').getByRole('spinbutton');
  }

  measurementField(label: 'Age' | 'Height (cm)' | 'Weight (kg)' | 'Goal weight (kg)' | 'Weight (lbs)' | 'Goal weight (lbs)'): Locator {
    return this.page.getByText(label, { exact: true }).locator('..').getByRole('spinbutton');
  }

  metricHeightField(): Locator {
    return this.page.getByPlaceholder('e.g. 175', { exact: true });
  }

  imperialHeightFeetField(): Locator {
    return this.page.getByPlaceholder('ft', { exact: true });
  }

  imperialHeightInchesField(): Locator {
    return this.page.getByPlaceholder('in', { exact: true });
  }

  async selectGoal(goal: string): Promise<void> {
    await this.page.getByRole('button', { name: goal, exact: true }).click();
  }

  async selectMedicalCondition(condition: string): Promise<void> {
    await this.medicalConditionIndicator(condition).click();
  }

  medicalConditionIndicator(condition: string): Locator {
    // The inspected UI renders a custom marker div inside a label rather than a checkbox input.
    return this.page.getByText(condition, { exact: true }).locator('..').locator('div').first();
  }

  async selectAllergy(allergy: string): Promise<void> {
    await this.page.getByRole('button', { name: allergy, exact: true }).click();
  }

  async fillRequiredFields(name: string, email: string): Promise<void> {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
  }
}
