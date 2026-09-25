import { test, type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

export type DashboardPeriod = 'week' | 'month' | 'year';

const PERIOD_BUTTONS: Record<DashboardPeriod, string> = {
  week: 'This Week',
  month: 'This Month',
  year: 'This Year',
};

const PERIOD_SUBTITLES: Record<DashboardPeriod, string> = {
  week: 'Practice summary for this week',
  month: 'Practice summary for this month',
  year: 'Practice summary for this year',
};

export class DashboardPage extends BasePage {
  readonly heading: Locator;
  readonly summaryHeading: Locator;
  readonly dashboardLink: Locator;
  readonly patientsLink: Locator;
  readonly menuLink: Locator;
  readonly settingsLink: Locator;
  readonly monitoringHeading: Locator;
  readonly nameColumn: Locator;
  readonly loadingCell: Locator;
  readonly copyCodeButton: Locator;
  readonly copyLinkButton: Locator;
  readonly weekButton: Locator;
  readonly monthButton: Locator;
  readonly yearButton: Locator;
  readonly exportButton: Locator;
  readonly table: Locator;
  readonly footerSummary: Locator;
  readonly rowsPerPage: Locator;
  readonly notificationHeading: Locator;
  readonly allNotificationsButton: Locator;
  readonly unreadNotificationsButton: Locator;
  readonly markAllAsReadButton: Locator;
  readonly clearAllNotificationsButton: Locator;
  readonly retrySyncButton: Locator;
  readonly dismissNotificationButton: Locator;
  readonly newNotificationCount: Locator;
  readonly profileButton: Locator;
  readonly languageButton: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Dashboard', exact: true });
    this.summaryHeading = page.getByRole('heading', { name: 'Your Dashboard', exact: true });
    this.dashboardLink = page.getByRole('link', { name: 'Dashboard Dashboard', exact: true });
    this.patientsLink = page.getByRole('link', { name: 'Patients Patients', exact: true });
    this.menuLink = page.getByRole('link', { name: 'Menu Menu', exact: true });
    this.settingsLink = page.getByRole('link', { name: 'Settings Settings', exact: true });
    this.monitoringHeading = page.getByRole('heading', { name: 'Active Patient Monitoring', exact: true });
    this.nameColumn = page.getByRole('columnheader', { name: 'Full Name', exact: true });
    this.loadingCell = page.getByRole('cell', { name: 'Loading...', exact: true });
    this.copyCodeButton = page.getByRole('button', { name: 'Copy Code', exact: true });
    this.copyLinkButton = page.getByRole('button', { name: 'Copy Link', exact: true });
    this.weekButton = page.getByRole('button', { name: PERIOD_BUTTONS.week, exact: true });
    this.monthButton = page.getByRole('button', { name: PERIOD_BUTTONS.month, exact: true });
    this.yearButton = page.getByRole('button', { name: PERIOD_BUTTONS.year, exact: true });
    this.exportButton = page.getByRole('button', { name: 'Export CSV', exact: true });
    this.table = page.getByRole('table').first();
    this.footerSummary = page.getByText(/^Showing \d+ out of \d+$/);
    this.rowsPerPage = page.getByRole('combobox').first();
    this.notificationHeading = page.getByRole('heading', { name: 'Notifications', exact: true });
    this.allNotificationsButton = page.getByRole('button', { name: 'All', exact: true });
    this.unreadNotificationsButton = page.getByRole('button', { name: 'UNREAD', exact: true });
    this.markAllAsReadButton = page.getByRole('button', { name: 'Mark all as read', exact: true });
    this.clearAllNotificationsButton = page.getByRole('button', { name: 'Clear all', exact: true });
    this.retrySyncButton = page.getByRole('button', { name: 'Retry sync', exact: true });
    this.dismissNotificationButton = page.getByRole('button', { name: 'Dismiss', exact: true });
    this.newNotificationCount = page.getByText('3 New Notification(s)', { exact: true });
    this.profileButton = page.getByRole('button', { name: /^Family Health \(Test\)/ });
    this.languageButton = page.getByRole('button', { name: /^(Language|Sprache|Langue)$/ });
    this.signOutButton = page.getByRole('button', { name: 'Sign Out', exact: true });
  }

  private get unnamedButtons(): Locator {
    return this.page.getByRole('button', { name: '', exact: true });
  }

  async open(): Promise<void> {
    await this.navigate('/nutritionist/dashboard');
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded(): Promise<void> {
    await this.heading.waitFor({ state: 'visible' });
    await this.loadingCell.waitFor({ state: 'hidden' });
    await this.exportButton.waitFor({ state: 'visible' });
  }

  periodSubtitle(period: DashboardPeriod): Locator {
    return this.page.getByText(PERIOD_SUBTITLES[period], { exact: true });
  }

  summaryCard(label: string): Locator {
    return this.page.getByText(label, { exact: true }).locator('..').locator('..');
  }

  patientRow(name: string): Locator {
    return this.table.getByRole('row').filter({ hasText: name }).first();
  }

  pageNumber(pageNumber: number): Locator {
    return this.page.getByRole('button', { name: String(pageNumber), exact: true });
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
    return this.page.getByRole('columnheader', { name, exact: true });
  }

  patientDetailHeading(name: string): Locator {
    return this.page.getByRole('heading', { name: name.toUpperCase(), exact: true });
  }

  notificationCardHeading(name: string): Locator {
    return this.page.getByRole('heading', { name, exact: true });
  }

  async selectPeriod(period: DashboardPeriod): Promise<void> {
    await test.step(`Select ${PERIOD_BUTTONS[period]}`, async () => {
      await this.page.getByRole('button', { name: PERIOD_BUTTONS[period], exact: true }).click();
      await this.periodSubtitle(period).waitFor({ state: 'visible' });
    });
  }

  async selectRowsPerPage(value: '10' | '20' | '50'): Promise<void> {
    await test.step(`Select ${value} rows per page`, async () => {
      await this.rowsPerPage.selectOption(value);
    });
  }

  async sortBy(columnName: string): Promise<void> {
    await test.step(`Sort table by ${columnName}`, async () => {
      await this.columnHeader(columnName).click();
    });
  }

  async openPatientDetails(name: string): Promise<void> {
    await test.step(`Open details for ${name}`, async () => {
      await this.patientRow(name).getByRole('button', { name: 'View', exact: true }).click();
      await this.patientDetailHeading(name).waitFor({ state: 'visible' });
    });
  }

  async closePatientDetails(): Promise<void> {
    await test.step('Close patient details', async () => {
      await this.unnamedButtons.last().click();
    });
  }

  async openProgress(): Promise<void> {
    await test.step('Open patient progress', async () => {
      await this.page.getByRole('button', { name: 'View Progress', exact: true }).click();
      await this.page.waitForURL(/\/progress\/?$/);
    });
  }

  async openMealPlan(name: string): Promise<void> {
    await test.step(`Open meal plan for ${name}`, async () => {
      await this.patientRow(name).getByRole('button', { name: 'Meal Plan', exact: true }).click();
      await this.page.waitForURL(/\/meal-plan\/?$/);
    });
  }

  async openNotifications(): Promise<void> {
    await test.step('Open notifications', async () => {
      await this.unnamedButtons.first().click();
      await this.notificationHeading.waitFor({ state: 'visible' });
    });
  }

  async openProfileMenu(): Promise<void> {
    await test.step('Open profile menu', async () => {
      await this.profileButton.click();
      await this.languageButton.waitFor({ state: 'visible' });
    });
  }

  async closeProfileMenu(): Promise<void> {
    await test.step('Close profile menu', async () => {
      await this.page.locator('div.fixed.inset-0.z-40').click();
      await this.languageButton.waitFor({ state: 'hidden' });
    });
  }

  async openLanguageMenu(): Promise<void> {
    await this.openProfileMenu();
    await test.step('Open language options', async () => {
      await this.languageButton.click();
      await this.page.getByRole('button', { name: 'English', exact: true }).waitFor({ state: 'visible' });
    });
  }
}
