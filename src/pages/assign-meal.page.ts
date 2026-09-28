import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class AssignMealPage extends BasePage {
  readonly patientSearch: Locator;
  readonly nextButton: Locator;
  readonly cancelButton: Locator;
  readonly previousButton: Locator;
  readonly continueButton: Locator;
  readonly dateInput: Locator;
  readonly noteInput: Locator;
  readonly quantityInput: Locator;

  constructor(page: Page) {
    super(page);
    this.patientSearch = page.getByPlaceholder('Search patients by name or email...', { exact: true });
    this.nextButton = page.getByRole('button', { name: 'Next', exact: true });
    this.cancelButton = page.getByRole('button', { name: 'Cancel', exact: true });
    this.previousButton = page.getByRole('button', { name: 'Previous', exact: true });
    this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    this.dateInput = page.locator('input[type="date"]');
    this.noteInput = page.getByPlaceholder('Add personalized instructions for your patient...', { exact: true });
    this.quantityInput = page.getByRole('spinbutton');
  }

  get dialogHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Assign Meal', exact: true });
  }

  patientCheckbox(name: string): Locator {
    return this.page.getByRole('checkbox', { name: new RegExp(name) });
  }

  slotButton(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true }).last();
  }

  async selectPatient(name: string): Promise<void> {
    await this.patientCheckbox(name).check();
  }

  async goToDetails(name?: string): Promise<void> {
    if (name) await this.selectPatient(name);
    await this.nextButton.click();
  }
}
