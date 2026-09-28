import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class MenuCreatePage extends BasePage {
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly descriptionInput: Locator;
  readonly cookTimeInput: Locator;
  readonly servingSizeInput: Locator;
  readonly visibilityButton: Locator;
  readonly categorySelect: Locator;
  readonly saveButton: Locator;
  readonly cancelLink: Locator;
  readonly addIngredientButton: Locator;
  readonly addStepButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: /^(Create Meal|Edit Meal)$/ });
    this.nameInput = page.getByPlaceholder('Enter meal name', { exact: true });
    this.descriptionInput = page.getByPlaceholder('Brief description of the meal', { exact: true });
    this.cookTimeInput = page.getByPlaceholder('Enter cooking time', { exact: true });
    this.servingSizeInput = page.getByPlaceholder('Enter serving size', { exact: true });
    this.visibilityButton = page.getByRole('button', { name: /^(Select visibility|Public|Private|Nutritionists\/Admins Only)$/ });
    this.categorySelect = page.locator('select').first();
    this.saveButton = page.getByRole('button', { name: 'Save Meal', exact: true });
    this.cancelLink = page.getByRole('link', { name: 'Cancel', exact: true });
    this.addIngredientButton = page.getByRole('button', { name: 'Add Ingredient', exact: true });
    this.addStepButton = page.getByRole('button', { name: 'Add Step', exact: true });
  }

  async open(): Promise<void> {
    await this.navigate('/nutritionist/menu/create');
    await this.heading.waitFor({ state: 'visible' });
    await this.nameInput.waitFor({ state: 'visible' });
  }

  async fillMealName(name: string): Promise<void> {
    await this.nameInput.fill(name);
  }

  macro(label: 'Calories (kcal)' | 'Protein (g)' | 'Carbs (g)' | 'Fat (g)'): Locator {
    const placeholder = {
      'Calories (kcal)': 'Enter calories',
      'Protein (g)': 'Enter protein',
      'Carbs (g)': 'Enter carbs',
      'Fat (g)': 'Enter fat',
    }[label];
    return this.page.getByPlaceholder(placeholder, { exact: true });
  }

  micronutrient(label: string): Locator {
    return this.page.getByText(label, { exact: true }).locator('xpath=..').getByRole('textbox');
  }

  async selectVisibility(visibility: 'Public' | 'Private' | 'Nutritionists/Admins Only'): Promise<void> {
    await this.visibilityButton.click();
    await this.page.getByRole('button', { name: visibility, exact: true }).click();
  }

  async selectCategory(category: string): Promise<void> {
    await this.categorySelect.selectOption({ label: category });
  }

  extraCategoryButton(category: string): Locator {
    return this.page.getByText('Also appears in', { exact: true }).locator('..').getByRole('button', { name: category, exact: true });
  }

  ingredientName(index: number): Locator {
    return this.page.getByPlaceholder('Enter ingredient name', { exact: true }).nth(index);
  }

  ingredientQuantity(index: number): Locator {
    return this.page.getByPlaceholder('Qty', { exact: true }).nth(index);
  }

  ingredientUnit(index: number): Locator {
    return this.ingredientName(index).locator('xpath=../..').getByRole('combobox');
  }

  ingredientRemoveButton(index: number): Locator {
    return this.ingredientName(index).locator('xpath=../..').getByRole('button');
  }

  get ingredientCount(): Locator {
    return this.page.getByPlaceholder('Enter ingredient name', { exact: true });
  }

  recipeStep(index: number): Locator {
    return this.page.getByPlaceholder('Describe this step briefly', { exact: true }).nth(index);
  }

  recipeStepRemoveButton(index: number): Locator {
    return this.recipeStep(index).locator('xpath=../..').getByRole('button');
  }

  get recipeStepCount(): Locator {
    return this.page.getByPlaceholder('Describe this step briefly', { exact: true });
  }

  get imageInput(): Locator {
    return this.page.locator('input[type="file"]');
  }
}
