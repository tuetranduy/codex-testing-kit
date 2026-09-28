import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export type MenuFilter = 'Type' | 'Calories' | 'Net Carbs' | 'Diet' | 'More Fat';

export class MenuPage extends BasePage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly createMealLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Menu', exact: true });
    this.searchInput = page.getByPlaceholder('Search foods or meals', { exact: true });
    this.createMealLink = page.getByRole('link', { name: 'Create Meal', exact: true });
  }

  async open(): Promise<void> {
    await this.navigate('/nutritionist/menu');
    await this.heading.waitFor({ state: 'visible' });
  }

  mealCard(name: string): Locator {
    return this.page.getByRole('heading', { name, exact: true, level: 3 }).first().locator('xpath=../..');
  }

  categoryTab(category: string): Locator {
    return this.page.getByRole('button', { name: category, exact: true }).first();
  }

  filterButton(filter: MenuFilter): Locator {
    return this.page.getByRole('button', { name: filter, exact: true });
  }

  async chooseFilter(filter: MenuFilter, option: string): Promise<void> {
    await this.filterButton(filter).click();
    await this.page.getByText(option, { exact: true }).first().click();
  }

  async clearFilter(filter: MenuFilter): Promise<void> {
    await this.filterButton(filter).waitFor({ state: 'visible' });
    await this.page.getByText('Clear filter', { exact: true }).last().click();
  }

  async openDetails(name: string): Promise<void> {
    await this.mealCard(name).getByRole('button', { name: 'View', exact: true }).click();
  }

  async assignFromCard(name: string): Promise<void> {
    await this.mealCard(name).getByRole('button', { name: 'Assign to Patient', exact: true }).click();
  }

  get mealDetails(): Locator {
    return this.page.getByRole('heading', { name: 'Meal Details', exact: true }).locator('xpath=../..');
  }

  get foodDetails(): Locator {
    return this.page.getByRole('heading', { name: 'Food', exact: true }).locator('xpath=../..');
  }

  async closeDetails(): Promise<void> {
    const drawerHeading = this.page.getByRole('heading', { name: /^(Meal Details|Food)$/ });
    const drawerHeader = drawerHeading.locator('xpath=..');
    await drawerHeader.getByRole('button').last().click();
    await drawerHeading.waitFor({ state: 'hidden' });
  }

  async openEditFromDetails(): Promise<void> {
    await this.page.locator('a[href*="/nutritionist/menu/"][href$="/edit"]').click();
  }

  async requestDeleteFromDetails(): Promise<void> {
    await this.mealDetails.getByRole('button').nth(1).click();
  }
}
