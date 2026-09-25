import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProgressPage extends BasePage {
  readonly heading: Locator;
  readonly patientLabel: Locator;
  readonly goBackButton: Locator;
  readonly todayButton: Locator;
  readonly weekButton: Locator;
  readonly monthButton: Locator;
  readonly noDataMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Progress', exact: true });
    this.patientLabel = page.getByText(/^Progress for /);
    this.goBackButton = page.getByRole('button', { name: 'Go back', exact: true });
    this.todayButton = page.getByRole('button', { name: 'Today', exact: true });
    this.weekButton = page.getByRole('button', { name: 'This Week', exact: true });
    this.monthButton = page.getByRole('button', { name: 'This Month', exact: true });
    this.noDataMessage = page.getByText('No data available', { exact: true }).first();
  }
}
