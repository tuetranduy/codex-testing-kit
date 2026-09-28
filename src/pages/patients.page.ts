import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class PatientsPage extends BasePage {
  readonly heading: Locator;
  readonly table: Locator;
  readonly searchInput: Locator;
  readonly filterToolbar: Locator;
  readonly dietStyleFilterButton: Locator;
  readonly genderFilterButton: Locator;
  readonly newPatientButton: Locator;
  readonly sendEmailButton: Locator;
  readonly rowsPerPage: Locator;
  readonly footerSummary: Locator;
  readonly loadingRow: Locator;
  readonly paginationButtons: Locator;
  readonly nextPageButton: Locator;
  readonly previousPageButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Patients', exact: true });
    this.table = page.getByRole('table');
    this.searchInput = page.getByPlaceholder('Search by uid, name...', { exact: true });
    this.filterToolbar = this.searchInput.locator('..').locator('..');
    this.dietStyleFilterButton = this.filterToolbar.getByRole('button', { name: /^Diet Style(?: \(\d+\))?$/ });
    this.genderFilterButton = this.filterToolbar.getByRole('button', { name: /^Gender(?: \(\d+\))?$/ });
    this.newPatientButton = page.getByRole('button', { name: 'New Patient', exact: true });
    this.sendEmailButton = page.getByRole('button', { name: 'Send email', exact: true });
    this.rowsPerPage = page.getByRole('combobox').first();
    this.footerSummary = page.getByText(/^Showing \d+ out of \d+$/);
    this.loadingRow = page.getByRole('row', { name: 'Loading...', exact: true });
    this.paginationButtons = this.footerSummary.locator('..').locator('..').getByRole('button');
    this.previousPageButton = this.paginationButtons.first();
    this.nextPageButton = this.paginationButtons.last();
  }

  async open(): Promise<void> {
    await this.navigate('/nutritionist/clients');
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded(): Promise<void> {
    await this.heading.waitFor({ state: 'visible' });
    await this.table.waitFor({ state: 'visible' });
    await this.loadingRow.waitFor({ state: 'hidden' });
    await this.footerSummary.waitFor({ state: 'visible' });
  }

  patientRow(nameOrEmail: string): Locator {
    return this.table.getByRole('row').filter({ hasText: nameOrEmail }).last();
  }

  async patientNames(): Promise<string[]> {
    const rows = this.table.getByRole('row');
    const names: string[] = [];
    for (let index = 1; index < await rows.count(); index += 1) {
      names.push((await rows.nth(index).getByRole('cell').first().innerText()).trim());
    }
    return names;
  }

  columnHeader(name: string): Locator {
    return this.table.getByRole('columnheader', { name, exact: true });
  }

  pageNumber(number: number): Locator {
    return this.page.getByRole('button', { name: String(number), exact: true });
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
  }

  async openDietStyleFilter(): Promise<void> {
    await this.dietStyleFilterButton.click();
  }

  dietStyleOption(option: 'All' | 'Vegan' | 'Vegetarian'): Locator {
    return this.dietStyleFilterButton.locator('..').getByRole('button', { name: option, exact: true });
  }

  async selectDietStyle(option: 'All' | 'Vegan' | 'Vegetarian'): Promise<void> {
    if (!await this.dietStyleOption(option).isVisible()) await this.openDietStyleFilter();
    await this.dietStyleOption(option).click();
  }

  async clearDietStyleFilter(): Promise<void> {
    const clear = this.dietStyleFilterButton.locator('..').getByRole('button', { name: 'Clear filter', exact: true });
    if (!await clear.isVisible()) await this.openDietStyleFilter();
    await clear.click();
  }

  async openGenderFilter(): Promise<void> {
    await this.genderFilterButton.click();
  }

  genderOption(option: 'Male' | 'Female'): Locator {
    return this.genderFilterButton.locator('..').getByRole('button', { name: option, exact: true });
  }

  async selectGender(option: 'Male' | 'Female'): Promise<void> {
    if (!await this.genderOption(option).isVisible()) await this.openGenderFilter();
    await this.genderOption(option).click();
  }

  async clearGenderFilter(): Promise<void> {
    const clear = this.genderFilterButton.locator('..').getByRole('button', { name: 'Clear filter', exact: true });
    if (!await clear.isVisible()) await this.openGenderFilter();
    await clear.click();
  }

  async sortBy(column: string): Promise<void> {
    await this.columnHeader(column).getByRole('button', { name: column, exact: true }).click();
  }

  async selectRowsPerPage(value: '10' | '20' | '50'): Promise<void> {
    await this.rowsPerPage.selectOption(value);
  }

  async openNewPatient(): Promise<void> {
    await this.newPatientButton.click();
    await this.page.getByRole('heading', { name: 'New Patient', exact: true }).waitFor({ state: 'visible' });
  }

  async openDetails(nameOrEmail: string): Promise<void> {
    const row = this.patientRow(nameOrEmail);
    const name = (await row.getByRole('cell').first().innerText()).trim();
    await row.getByRole('button', { name: 'View', exact: true }).click();
    const heading = this.page.getByRole('heading', { name: name.toUpperCase(), exact: true }).first();
    await heading.waitFor({ state: 'visible' });
  }

  rowActionsButton(nameOrEmail: string): Locator {
    // Verified in the live DOM: the action button has no accessible name; its SVG distinguishes it from the two alt-text image actions.
    return this.patientRow(nameOrEmail).locator('button:has(svg)');
  }

  async openRowActions(nameOrEmail: string): Promise<void> {
    await this.rowActionsButton(nameOrEmail).click();
  }

  async openSendEmail(nameOrEmail: string): Promise<void> {
    await this.openRowActions(nameOrEmail);
    await this.sendEmailButton.click();
  }

  async cancelRemoval(nameOrEmail: string): Promise<void> {
    await this.openRowActions(nameOrEmail);
    await this.page.getByRole('button', { name: 'Remove Patient', exact: true }).click();
    await this.page.getByRole('heading', { name: 'Remove patient', exact: true }).waitFor({ state: 'visible' });
    await this.page.getByRole('button', { name: 'Cancel', exact: true }).click();
  }

  async removePatient(nameOrEmail: string): Promise<void> {
    await this.openRowActions(nameOrEmail);
    await this.page.getByRole('button', { name: 'Remove Patient', exact: true }).click();
    await this.page.getByRole('button', { name: 'Remove', exact: true }).click();
    await this.patientRow(nameOrEmail).waitFor({ state: 'detached' });
  }

  async removeIfPresent(nameOrEmail: string): Promise<void> {
    await this.open();
    await this.search(nameOrEmail);
    const row = this.patientRow(nameOrEmail);
    if (await row.count() === 0) return;
    await this.removePatient(nameOrEmail);
  }
}
