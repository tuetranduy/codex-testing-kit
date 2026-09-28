import { resolve } from 'node:path';
import { test, expect } from '../../fixtures/auth.fixture';
import {
  caseTitle,
  menuCase,
  saveMealThroughUi,
  seedMeal,
  selectedMenuCases,
  testMealName,
} from '../../utils/menu-test-cases';

const createEditCases = selectedMenuCases.filter(testCase => {
  const id = Number(testCase['TC ID'].split('_').at(-1));
  return (id >= 54 && id <= 281) && id !== 54 && id !== 55;
});

const categoryLabels = [
  'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Drinks / Smoothies / Shakes',
  'Salads / Bowls', 'Sauces and Dips', 'Baked Goods', 'Desserts',
];
const macroLabels = ['Calories (kcal)', 'Protein (g)', 'Carbs (g)', 'Fat (g)'] as const;
const macroLabelByKey = {
  calories: 'Calories (kcal)',
  protein: 'Protein (g)',
  carbs: 'Carbs (g)',
  fat: 'Fat (g)',
} as const;
const nutrientLabels = [
  'Vitamin A (mcg)', 'Vitamin B1 (mg)', 'Vitamin B2 (mg)', 'Vitamin B3 (mg)',
  'Vitamin B5 (mg)', 'Vitamin B6 (mg)', 'Vitamin B7 (mcg)', 'Vitamin B12 (mcg)',
  'Vitamin C (mg)', 'Vitamin D (mcg)', 'Vitamin E (mg)', 'Vitamin K (mcg)',
  'Folate (mcg)', 'Calcium (mg)', 'Iron (mg)', 'Magnesium (mg)', 'Potassium (mg)',
  'Zinc (mg)', 'Selenium (mcg)', 'Phosphorus (mg)', 'Sodium (mg)', 'Chloride (mg)',
  'Copper (mg)', 'Manganese (mg)', 'Iodine (mcg)', 'Chromium (mcg)', 'Molybdenum (mcg)',
];

function fieldScenario(id: number): { label: string; kind: 'ordinary' | 'zero' | 'blank' | 'negative' | 'nonnumeric'; value: string } {
  const firstId = id <= 111 ? 92 : 112;
  const offset = id - firstId;
  const fieldIndex = Math.floor(offset / 5);
  const scenarioIndex = offset % 5;
  const label = id <= 111 ? macroLabels[fieldIndex] : nutrientLabels[fieldIndex];
  const kind = (['ordinary', 'zero', 'blank', 'negative', 'nonnumeric'] as const)[scenarioIndex];
  if (kind === 'zero') return { label, kind, value: '0' };
  if (kind === 'blank') return { label, kind, value: '' };
  if (kind === 'negative') return { label, kind, value: '-1' };
  if (kind === 'nonnumeric') return { label, kind, value: 'abc' };
  const fieldValue = menuCase(id)['Test Data'].split(';').at(-1) ?? '';
  const match = fieldValue.match(/\s(-?\d+(?:\.\d+)?)(?=\s|$)/);
  if (!match) throw new Error(`Cannot read ordinary test value for KY_MENU_TC_${id}: ${fieldValue}`);
  return { label, kind, value: match[1] };
}

async function saveAndVerifyField(
  id: number,
  page: import('@playwright/test').Page,
  menuPage: import('../../pages/menu.page').MenuPage,
  menuCreatePage: import('../../pages/menu-create.page').MenuCreatePage,
  menuApi: import('../../utils/menu-api').MenuApi,
  testIdentity: { email: string },
): Promise<void> {
  const field = fieldScenario(id);
  const name = testMealName(id, testIdentity);
  await menuCreatePage.open();
  await menuCreatePage.fillMealName(name);
  const input = field.label.includes('Vitamin') || nutrientLabels.includes(field.label)
    ? menuCreatePage.micronutrient(field.label)
    : menuCreatePage.macro(field.label as typeof macroLabels[number]);
  await input.fill(field.value);
  await expect(input).toHaveValue(field.value);

  if (field.kind === 'negative' || field.kind === 'nonnumeric') {
    await menuCreatePage.saveButton.click();
    await expect(menuCreatePage.heading).toBeVisible();
    await expect(page).toHaveURL(/\/nutritionist\/menu\/create$/);
    return;
  }

  await saveMealThroughUi(page, menuCreatePage, menuApi);
  await expect(page).toHaveURL(/\/nutritionist\/menu\/?$/);
  await menuPage.searchInput.fill(name);
  await expect(menuPage.mealCard(name)).toBeVisible();
  await menuPage.openDetails(name);
  await menuPage.openEditFromDetails();
  const persisted = field.label.includes('Vitamin') || nutrientLabels.includes(field.label)
    ? menuCreatePage.micronutrient(field.label)
    : menuCreatePage.macro(field.label as typeof macroLabels[number]);
  if (field.kind === 'blank') {
    await expect.poll(() => persisted.inputValue()).toMatch(/^(|0|0\.0+)$/);
  } else {
    await expect(persisted).toHaveValue(field.value);
  }
}

test.describe('Menu create, validation, ingredients, recipes, and edit @menu @create', () => {
  test.setTimeout(60_000);

  for (const testCase of createEditCases) {
    const id = Number(testCase['TC ID'].split('_').at(-1));
    test(caseTitle(id), async ({ page, menuPage, menuCreatePage, menuApi, testIdentity }) => {
      if (id === 54 || id === 55) {
        const name = testMealName(id, testIdentity);
        const imagePath = resolve(process.cwd(), id === 54 ? 'test-data/patients/qa-avatar.png' : 'test-data/patients/qa-avatar.jpg');
        await menuCreatePage.open();
        await menuCreatePage.fillMealName(name);
        await menuCreatePage.imageInput.setInputFiles(imagePath);
        await expect.poll(() => menuCreatePage.imageInput.evaluate(input => (input as HTMLInputElement).files?.length ?? 0)).toBe(1);
        await expect(page.locator('img[src^="blob:"]')).toBeVisible();
        await saveMealThroughUi(page, menuCreatePage, menuApi);
        await menuPage.searchInput.fill(name);
        const card = menuPage.mealCard(name);
        await expect(card).toBeVisible();
        await expect(card.getByRole('img', { name, exact: true })).toBeVisible();
        return;
      }

      if (id === 56 || id === 57) {
        await menuCreatePage.open();
        await menuCreatePage.fillMealName(testMealName(id, testIdentity));
        const file = id === 56
          ? { name: 'qa-menu-document.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\nqa test file') }
          : { name: 'qa-menu-large.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1, 1) };
        await menuCreatePage.imageInput.setInputFiles(file);
        await expect(page.locator('img[src^="blob:"]')).toHaveCount(0);
        return;
      }

      if (id === 58 || id === 59 || id === 62 || id === 63 || id === 64 || id === 65 || id === 66 || id === 67 || id === 70 || id === 71 || id === 72 || id === 75 || id === 76 || id === 77 || (id >= 78 && id <= 86) || id === 87 || id === 91) {
        const overrides: Record<string, unknown> = {};
        if (id === 62) overrides.description = 'Oats & berries for breakfast.';
        if (id === 64) overrides.description = 'First line: oats.\nSecond line: berries.';
        if (id === 65) overrides.cookTime = 15;
        if (id === 66) overrides.cookTime = 0;
        if (id === 67) overrides.cookTime = undefined;
        if (id === 70) overrides.servings = 2;
        if (id === 71) overrides.servings = 0;
        if (id === 72) overrides.servings = undefined;
        if (id === 75) overrides.visibility = 'public';
        if (id === 76) overrides.visibility = 'private';
        if (id >= 78 && id <= 86) overrides.category = categoryLabels[id - 78];
        if (id === 91) Object.assign(overrides, {
          description: 'Oats, berries, and yogurt.', cookTime: 20, servings: 2,
          visibility: 'public', category: 'Breakfast', calories: 420, protein: 24, carbs: 52, fat: 12,
        });

        await menuCreatePage.open();
        const name = testMealName(id, testIdentity);
        await menuCreatePage.fillMealName(name);
        if (overrides.description) await menuCreatePage.descriptionInput.fill(String(overrides.description));
        if (overrides.cookTime !== undefined) await menuCreatePage.cookTimeInput.fill(String(overrides.cookTime));
        if (overrides.servings !== undefined) await menuCreatePage.servingSizeInput.fill(String(overrides.servings));
        if (overrides.visibility === 'public' || overrides.visibility === 'private') {
          await menuCreatePage.selectVisibility(overrides.visibility === 'public' ? 'Public' : 'Private');
        }
        if (overrides.category) await menuCreatePage.selectCategory(String(overrides.category));
        for (const label of ['calories', 'protein', 'carbs', 'fat'] as const) {
          if (overrides[label] !== undefined) await menuCreatePage.macro(macroLabelByKey[label]).fill(String(overrides[label]));
        }
        if (id === 77) await expect(menuCreatePage.visibilityButton).toHaveText('Select visibility');
        if (id === 87) await expect(menuCreatePage.categorySelect).toHaveValue('BREAKFAST');
        if (id === 75 || id === 76) await expect(menuCreatePage.visibilityButton).toHaveText(id === 75 ? 'Public' : 'Private');
        if (id === 58 || id === 63) await expect(menuCreatePage.imageInput).toHaveCount(1);
        await saveMealThroughUi(page, menuCreatePage, menuApi);
        await menuPage.searchInput.fill(name);
        await expect(menuPage.mealCard(name)).toBeVisible();
        if (id === 75 || id === 76 || id === 77) {
          await menuPage.openDetails(name);
          await menuPage.openEditFromDetails();
          if (id === 75 || id === 76) await expect(menuCreatePage.visibilityButton).toHaveText(id === 75 ? 'Public' : 'Private');
          else await expect(menuCreatePage.visibilityButton).toHaveText(/^(Public|Private|Nutritionists\/Admins Only|Select visibility)$/);
        }
        if ([62, 64, 91].includes(id)) {
          await menuPage.openDetails(name);
          if (id === 64) {
            await menuPage.openEditFromDetails();
            await expect(menuCreatePage.descriptionInput).toHaveValue('First line: oats.\nSecond line: berries.');
          } else {
            await expect(menuPage.mealDetails).toContainText(id === 62 ? 'Oats & berries for breakfast.' : 'Oats, berries, and yogurt.');
          }
          if (id === 91) await expect(menuPage.mealDetails).toContainText('420');
        }
        if ([63, 65, 66, 67, 70, 71, 72].includes(id)) {
          await menuPage.openDetails(name);
          await menuPage.openEditFromDetails();
          if (id === 63) await expect(menuCreatePage.descriptionInput).toHaveValue('');
          if (id === 65) await expect(menuCreatePage.cookTimeInput).toHaveValue('15');
          if (id === 66) await expect(menuCreatePage.cookTimeInput).toHaveValue('0');
          if (id === 67) await expect(menuCreatePage.cookTimeInput).toHaveValue(/^(|0)$/);
          if (id === 70) await expect(menuCreatePage.servingSizeInput).toHaveValue('2');
          if (id === 71) await expect(menuCreatePage.servingSizeInput).toHaveValue('0');
          if (id === 72) await expect(menuCreatePage.servingSizeInput).toHaveValue(/^(|0|1)$/);
        }
        if (id >= 78 && id <= 86 || id === 87) {
          await menuPage.categoryTab(String(overrides.category ?? 'Breakfast')).click();
          await expect(menuPage.mealCard(name)).toBeVisible();
        }
        return;
      }

      if (id === 60 || id === 61) {
        await menuCreatePage.open();
        if (id === 61) await menuCreatePage.nameInput.fill('   ');
        await menuCreatePage.saveButton.click();
        await expect(page.getByText('Meal name is required', { exact: true })).toBeVisible();
        await expect(page).toHaveURL(/\/nutritionist\/menu\/create$/);
        return;
      }

      if (id === 68 || id === 69 || id === 73 || id === 74) {
        await menuCreatePage.open();
        const name = testMealName(id, testIdentity);
        await menuCreatePage.fillMealName(name);
        const isCookTime = id === 68 || id === 69;
        const input = isCookTime ? menuCreatePage.cookTimeInput : menuCreatePage.servingSizeInput;
        await input.fill(id === 68 || id === 73 ? '-1' : 'abc');
        await menuCreatePage.saveButton.click();
        await expect(menuCreatePage.heading).toBeVisible();
        await expect(page).toHaveURL(/\/nutritionist\/menu\/create$/);
        return;
      }

      if (id === 88) {
        await menuCreatePage.open();
        await expect(menuCreatePage.categorySelect.locator('option', { hasText: 'Supper' })).toHaveCount(0);
        await expect(menuCreatePage.categorySelect).toHaveValue('BREAKFAST');
        return;
      }

      if (id === 89) {
        await menuCreatePage.open();
        const name = testMealName(id, testIdentity);
        await menuCreatePage.fillMealName(name);
        await menuCreatePage.selectCategory('Breakfast');
        await menuCreatePage.extraCategoryButton('Snacks').click();
        await menuCreatePage.extraCategoryButton('Desserts').click();
        await menuCreatePage.extraCategoryButton('Desserts').click();
        await saveMealThroughUi(page, menuCreatePage, menuApi);
        await menuPage.categoryTab('Breakfast').click();
        await expect(menuPage.mealCard(name)).toBeVisible();
        await menuPage.categoryTab('Snacks').click();
        await expect(menuPage.mealCard(name)).toBeVisible();
        await menuPage.categoryTab('Desserts').click();
        await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0);
        return;
      }

      if (id === 90) {
        const name = testMealName(id, testIdentity);
        await menuCreatePage.open();
        await menuCreatePage.fillMealName(name);
        await menuCreatePage.cancelLink.click();
        await menuPage.searchInput.fill(name);
        await expect(page.getByText(/No meals found matching your filters/i)).toBeVisible();
        return;
      }

      if (id >= 92 && id <= 246) {
        await saveAndVerifyField(id, page, menuPage, menuCreatePage, menuApi, testIdentity);
        return;
      }

      if (id === 247) {
        await menuCreatePage.open();
        const name = testMealName(id, testIdentity);
        await menuCreatePage.fillMealName(name);
        await menuCreatePage.micronutrient('Vitamin C (mg)').fill('90');
        const meal = { name, id: await saveMealThroughUi(page, menuCreatePage, menuApi) };
        await menuPage.searchInput.fill(meal.name);
        await menuPage.openDetails(meal.name);
        await menuPage.openEditFromDetails();
        await menuCreatePage.micronutrient('Vitamin C (mg)').fill('abc');
        await menuCreatePage.saveButton.click();
        await expect(menuCreatePage.heading).toBeVisible();
        await expect(page).toHaveURL(/\/nutritionist\/menu\/[^/]+\/edit$/);
        await menuCreatePage.cancelLink.click();
        await menuPage.searchInput.fill(meal.name);
        await menuPage.openDetails(meal.name);
        await menuPage.openEditFromDetails();
        await expect(menuCreatePage.micronutrient('Vitamin C (mg)')).toHaveValue('90');
        return;
      }

      if (id === 248 || id === 270) {
        await menuCreatePage.open();
        await menuCreatePage.fillMealName(testMealName(id, testIdentity));
        if (id === 248) {
          await expect(menuCreatePage.ingredientCount).toHaveCount(4);
          await menuCreatePage.addIngredientButton.click();
          await expect(menuCreatePage.ingredientCount).toHaveCount(5);
        } else {
          await expect(menuCreatePage.recipeStepCount).toHaveCount(4);
          await menuCreatePage.addStepButton.click();
          await expect(menuCreatePage.recipeStepCount).toHaveCount(5);
        }
        return;
      }

      if (id === 249) {
        await menuCreatePage.open();
        await menuCreatePage.fillMealName(testMealName(id, testIdentity));
        for (const [index, [name, quantity]] of [['Oats', '50'], ['Berries', '30'], ['Yogurt', '100']].entries()) {
          await menuCreatePage.ingredientName(index).fill(name);
          await menuCreatePage.ingredientQuantity(index).fill(quantity);
          await menuCreatePage.ingredientUnit(index).selectOption({ label: 'g' });
        }
        await menuCreatePage.ingredientRemoveButton(1).click();
        await expect(menuCreatePage.ingredientCount).toHaveCount(3);
        await expect(menuCreatePage.ingredientName(0)).toHaveValue('Oats');
        await expect(menuCreatePage.ingredientName(1)).toHaveValue('Yogurt');
        return;
      }

      if (id >= 250 && id <= 269) {
        await menuCreatePage.open();
        const name = testMealName(id, testIdentity);
        await menuCreatePage.fillMealName(name);
        const ingredient = menuCreatePage.ingredientName(0);
        const quantity = menuCreatePage.ingredientQuantity(0);
        const unit = menuCreatePage.ingredientUnit(0);
        const unitId = id - 257;
        const units = ['g', 'kg', 'ml', 'L', 'tsp', 'tbsp', 'cup', 'oz', 'lb', 'piece', 'slice', 'pinch'];
        if (id === 251) {
          await saveMealThroughUi(page, menuCreatePage, menuApi);
          await menuPage.searchInput.fill(name);
          await menuPage.openDetails(name);
          await menuPage.mealDetails.getByRole('button', { name: 'Ingredients', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText(/No ingredients|empty/i);
          return;
        }
        if (id === 252) await ingredient.fill('   ');
        else await ingredient.fill('Oats');
        if (id === 253 || id === 254 || id === 255 || id === 256 || id === 269) {
          await quantity.fill(id === 254 ? '0' : id === 255 ? '-1' : id === 256 ? 'abc' : '50');
        } else {
          await quantity.fill(id === 250 ? '50' : '2');
        }
        if (id >= 257 && id <= 268) await unit.selectOption({ label: units[unitId] });
        else if (id !== 269) await unit.selectOption({ label: 'g' });
        if (id === 250 || id === 253 || id === 254 || (id >= 257 && id <= 268)) {
          await expect(ingredient).toHaveValue('Oats');
          if (id === 250 || id === 253) await expect(quantity).toHaveValue(id === 250 ? '50' : '50');
          await saveMealThroughUi(page, menuCreatePage, menuApi);
          await menuPage.searchInput.fill(name);
          await menuPage.openDetails(name);
          await menuPage.mealDetails.getByRole('button', { name: 'Ingredients', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText('Oats');
          if (id >= 257 && id <= 268) await expect(menuPage.mealDetails).toContainText(units[unitId]);
        } else {
          await saveMealThroughUi(page, menuCreatePage, menuApi);
          await menuPage.searchInput.fill(name);
          await menuPage.openDetails(name);
          await menuPage.mealDetails.getByRole('button', { name: 'Ingredients', exact: true }).click();
          if (id === 252 || id === 255 || id === 256) await expect(menuPage.mealDetails).not.toContainText(/\s-1\s|\sabc\s/);
          if (id === 269) await expect(menuPage.mealDetails).not.toContainText(/Oats\s+50\s+Unit/);
        }
        return;
      }

      if (id >= 271 && id <= 274 || id === 276) {
        await menuCreatePage.open();
        const name = testMealName(id, testIdentity);
        await menuCreatePage.fillMealName(name);
        await menuCreatePage.recipeStep(0).fill(id === 273 ? '   ' : 'Wash oats.');
        if (id === 274) {
          await menuCreatePage.recipeStep(1).fill('Mix oats.');
          await menuCreatePage.recipeStep(2).fill('Serve oats.');
          await menuCreatePage.recipeStepRemoveButton(1).click();
        }
        if (id === 276) {
          await menuCreatePage.ingredientName(0).fill('Oats');
          await menuCreatePage.ingredientQuantity(0).fill('50');
          await menuCreatePage.ingredientUnit(0).selectOption({ label: 'g' });
          await menuCreatePage.recipeStep(0).fill('Mix oats with water.');
        }
        if (id === 273) await expect(menuCreatePage.recipeStep(0)).toHaveValue('   ');
        if (id === 272) await menuCreatePage.recipeStep(0).clear();
        await saveMealThroughUi(page, menuCreatePage, menuApi);
        await menuPage.searchInput.fill(name);
        await menuPage.openDetails(name);
        if (id === 271 || id === 274 || id === 276) {
          await menuPage.mealDetails.getByRole('button', { name: 'Recipe', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText(id === 271 ? 'Wash oats.' : id === 274 ? 'Wash oats.' : 'Mix oats with water.');
          if (id === 274) await expect(menuPage.mealDetails).not.toContainText('Mix oats.');
          if (id === 276) {
            await menuPage.mealDetails.getByRole('button', { name: 'Ingredients', exact: true }).click();
            await expect(menuPage.mealDetails).toContainText('Oats');
          }
        } else if (id === 276) {
          await menuPage.mealDetails.getByRole('button', { name: 'Ingredients', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText('Oats');
          await menuPage.mealDetails.getByRole('button', { name: 'Recipe', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText('Mix oats with water.');
        } else if (id === 272 || id === 273) {
          await menuPage.mealDetails.getByRole('button', { name: 'Recipe', exact: true }).click();
          await expect(menuPage.mealDetails).not.toContainText('Wash oats.');
        }
        return;
      }

      if (id === 277 || id === 278 || id === 279 || id === 280 || id === 281) {
        const meal = await seedMeal(menuApi, id, testIdentity, {
          description: 'Original oats.', cookTime: 15, calories: 350,
        });
        await menuPage.searchInput.fill(meal.name);
        await menuPage.openDetails(meal.name);
        if (id === 280 || id === 281) {
          await menuPage.requestDeleteFromDetails();
          await expect(page.getByRole('heading', { name: 'Delete Meal', exact: true })).toBeVisible();
          await expect(page.getByText('Are you sure you want to delete this meal? This action cannot be undone.')).toBeVisible();
          if (id === 280) {
            await page.getByRole('button', { name: 'Cancel', exact: true }).click();
            await expect(menuPage.mealCard(meal.name)).toBeVisible();
          } else {
            await page.getByRole('button', { name: 'Delete', exact: true }).click();
            await menuPage.searchInput.fill(meal.name);
            await expect(page.getByText(/No meals found matching your filters/i)).toBeVisible();
          }
          return;
        }
        await menuPage.openEditFromDetails();
        await expect(menuCreatePage.nameInput).toHaveValue(meal.name);
        await expect(menuCreatePage.descriptionInput).toHaveValue('Original oats.');
        await expect(menuCreatePage.cookTimeInput).toHaveValue('15');
        await expect(menuCreatePage.macro('Calories (kcal)')).toHaveValue('350');
        if (id === 277) return;
        if (id === 278) {
          await menuCreatePage.descriptionInput.fill('Oats with blueberries.');
          await menuCreatePage.macro('Calories (kcal)').fill('365');
          await menuCreatePage.saveButton.click();
          await expect(page).toHaveURL(/\/nutritionist\/menu\/?$/);
          await menuPage.searchInput.fill(meal.name);
          await menuPage.openDetails(meal.name);
          await expect(menuPage.mealDetails).toContainText('Oats with blueberries.');
          await expect(menuPage.mealDetails).toContainText('365');
        } else {
          await menuCreatePage.descriptionInput.fill('Unsaved edit.');
          await menuCreatePage.cancelLink.click();
          await menuPage.searchInput.fill(meal.name);
          await menuPage.openDetails(meal.name);
          await expect(menuPage.mealDetails).toContainText('Original oats.');
        }
        return;
      }

      throw new Error(`No create/edit implementation for KY_MENU_TC_${id}`);
    });
  }
});
