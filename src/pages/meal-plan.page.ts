import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class MealPlanPage extends BasePage {
  readonly heading: Locator;
  readonly goBackButton: Locator;
  readonly cancelButton: Locator;
  readonly saveButton: Locator;
  readonly previousWeekButton: Locator;
  readonly nextWeekButton: Locator;
  readonly weekLabel: Locator;
  readonly chartViewButton: Locator;
  readonly addMealSlotButton: Locator;
  readonly exportButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Meal Chart', exact: true });
    this.goBackButton = page.getByRole('button', { name: 'Go back', exact: true });
    this.cancelButton = page.getByRole('button', { name: 'Cancel', exact: true });
    this.saveButton = page.getByRole('button', { name: 'Save', exact: true });
    this.previousWeekButton = page.getByRole('button', { name: 'Previous week', exact: true });
    this.nextWeekButton = page.getByRole('button', { name: 'Next week', exact: true });
    this.weekLabel = page.getByText(/^[A-Z][a-z]{2} \d{1,2}, \d{4} - [A-Z][a-z]{2} \d{1,2}, \d{4}$/);
    this.chartViewButton = page.getByRole('button', { name: 'Chart View', exact: true });
    this.addMealSlotButton = page.getByRole('button', { name: 'Add Meal Slot', exact: true });
    this.exportButton = page.getByRole('button', { name: 'Export', exact: true });
  }
}
