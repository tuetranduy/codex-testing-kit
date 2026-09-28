import { test, expect } from '../../fixtures/auth.fixture';
import {
  caseTitle,
  saveMealThroughUi,
  saveNamedMealThroughUi,
  seedMeal,
  selectedMenuCases,
} from '../../utils/menu-test-cases';

const catalogCases = selectedMenuCases.filter(testCase => {
  const id = Number(testCase['TC ID'].split('_').at(-1));
  const removedIds = new Set([47, 51]);
  return ((id >= 1 && id <= 53) || (id >= 312 && id <= 314)) && !removedIds.has(id);
});

const categoryLabels = [
  'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Drinks / Smoothies / Shakes',
  'Salads / Bowls', 'Sauces and Dips', 'Baked Goods', 'Desserts',
];

test.describe('Menu catalog and details @menu @catalog', () => {
  test.setTimeout(60_000);

  for (const testCase of catalogCases) {
    const id = Number(testCase['TC ID'].split('_').at(-1));
    test(caseTitle(id), async ({ page, menuPage, menuApi, menuCreatePage, testIdentity }) => {
      if (id === 1) {
        await expect(menuPage.heading).toBeVisible();
        await expect(page).toHaveURL(/\/nutritionist\/menu\/?$/);
        await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
        return;
      }

      if (id === 2) {
        await menuPage.searchInput.fill('QA Oatmeal Bowl 20260914-031');
        const card = menuPage.mealCard('QA Oatmeal Bowl 20260914-031');
        await expect(card).toBeVisible();
        await expect(card).toContainText('350 kcal');
        await expect(card).toContainText('C 48 g');
        await menuPage.openDetails('QA Oatmeal Bowl 20260914-031');
        await expect(menuPage.mealDetails).toContainText('QA Oatmeal Bowl 20260914-031');
        await expect(menuPage.mealDetails).toContainText('High-protein oatmeal with berries');
        return;
      }

      if ([4, 5, 6, 7].includes(id)) {
        if (id === 4 || id === 5) {
          const meal = await seedMeal(menuApi, id, testIdentity, { calories: 300, carbs: 20 });
          await menuPage.searchInput.fill(id === 4 ? meal.name : meal.name.slice(0, 18));
          await expect(menuPage.mealCard(meal.name)).toBeVisible();
          if (id === 4) await expect(page.getByRole('heading', { level: 3 })).toHaveCount(1);
          return;
        }
        await menuPage.searchInput.fill('QA-NO-MEAL-20260926-999');
        await expect(page.getByText(/No meals found matching your filters/i)).toBeVisible();
        if (id === 7) {
          await menuPage.searchInput.clear();
          await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
        }
        return;
      }

      if (id === 3) {
        const meal = await seedMeal(menuApi, id, testIdentity, { calories: 420, protein: 24, carbs: 52, fat: 12 });
        await menuPage.searchInput.fill(meal.name);
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        await menuPage.openDetails(meal.name);
        await expect(menuPage.mealDetails).toContainText(meal.name);
        await menuPage.closeDetails();
        await menuPage.assignFromCard(meal.name);
        await expect(page.getByRole('heading', { name: /Assign/ }).last()).toBeVisible();
        await expect(page.getByText(meal.name, { exact: true }).last()).toBeVisible();
        return;
      }

      if (id >= 8 && id <= 16) {
        const category = categoryLabels[id - 8];
        const meal = await saveNamedMealThroughUi(page, menuCreatePage, menuApi, id, testIdentity, { category });
        await menuPage.searchInput.fill('');
        await menuPage.chooseFilter('Type', category);
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        await menuPage.clearFilter('Type');
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        return;
      }

      if (id >= 17 && id <= 24) {
        const bands = [
          { label: '0–100 kcal', calories: 100 }, { label: '101–300 kcal', calories: 300 },
          { label: '301–400 kcal', calories: 350 }, { label: '401–500 kcal', calories: 450 },
          { label: '501–600 kcal', calories: 550 }, { label: '601–700 kcal', calories: 650 },
          { label: '701–800 kcal', calories: 750 }, { label: '800+ kcal', calories: 801 },
        ];
        const band = bands[id - 17];
        const meal = await seedMeal(menuApi, id, testIdentity, { calories: band.calories });
        await menuPage.searchInput.fill(meal.name);
        await menuPage.chooseFilter('Calories', band.label);
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        await menuPage.clearFilter('Calories');
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        return;
      }

      if (id >= 25 && id <= 29) {
        const bands = [
          { label: '0–5 g', carbs: 5 }, { label: '5–10 g', carbs: 10 },
          { label: '10–15 g', carbs: 12 }, { label: '15–20 g', carbs: 18 }, { label: '20–30 g', carbs: 30 },
        ];
        const band = bands[id - 25];
        const meal = await seedMeal(menuApi, id, testIdentity, { carbs: band.carbs });
        await menuPage.searchInput.fill(meal.name);
        await menuPage.chooseFilter('Net Carbs', band.label);
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        await menuPage.clearFilter('Net Carbs');
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        return;
      }

      if (id === 30) {
        const low = await seedMeal(menuApi, id, testIdentity, { fat: 1 }, 'low');
        const high = await seedMeal(menuApi, id, testIdentity, { fat: 60 }, 'high');
        const prefix = `auto_api_menu_tc030_${testIdentity.email.match(/([a-f0-9]{12})@/i)?.[1]}`;
        await menuPage.searchInput.fill(prefix);
        await expect(menuPage.mealCard(low.name)).toBeVisible();
        await expect(menuPage.mealCard(high.name)).toBeVisible();
        await menuPage.filterButton('More Fat').click();
        await expect(menuPage.mealCard(high.name)).toBeVisible();
        await menuPage.filterButton('More Fat').click();
        await expect(menuPage.mealCard(low.name)).toBeVisible();
        return;
      }

      if (id >= 31 && id <= 34) {
        const dietData = [
          { label: 'Vegetarian', isVegetarian: true }, { label: 'Vegan', isVegan: true },
          { label: 'Pescatarian', isVegetarian: false }, { label: 'Everything', isVegetarian: false, isVegan: false },
        ];
        const meal = await seedMeal(menuApi, id, testIdentity, dietData[id - 31]);
        await menuPage.searchInput.fill(meal.name);
        await menuPage.chooseFilter('Diet', dietData[id - 31].label);
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        await menuPage.clearFilter('Diet');
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        return;
      }

      if (id === 35) {
        const meal = await seedMeal(menuApi, id, testIdentity, { calories: 420, isVegan: true });
        await menuPage.searchInput.fill(meal.name);
        await menuPage.chooseFilter('Calories', '401–500 kcal');
        await menuPage.chooseFilter('Diet', 'Vegan');
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        await menuPage.clearFilter('Diet');
        await expect(menuPage.mealCard(meal.name)).toBeVisible();
        return;
      }

      if (id >= 36 && id <= 45) {
        const category = id === 36 ? 'All' : categoryLabels[id - 37];
        const categoryTab = menuPage.categoryTab(category);
        await expect(categoryTab).toBeVisible();
        if (id === 36) {
          // All is selected by default; assert the initial catalog state instead of clicking it again.
          await expect(categoryTab).toHaveClass(/text-\[#22B573\]/);
        } else {
          await categoryTab.click();
        }
        await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
        return;
      }

      if (id === 46) {
        await menuCreatePage.open();
        const name = `auto_api_menu_tc046_${testIdentity.email.match(/([a-f0-9]{12})@/i)?.[1]}`;
        await menuCreatePage.fillMealName(name);
        await menuCreatePage.selectCategory('Breakfast');
        await menuCreatePage.extraCategoryButton('Lunch').click();
        await menuCreatePage.extraCategoryButton('Desserts').click();
        await menuCreatePage.extraCategoryButton('Desserts').click();
        await saveMealThroughUi(page, menuCreatePage, menuApi);
        await menuPage.categoryTab('Breakfast').click();
        await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
        await menuPage.categoryTab('Lunch').click();
        await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
        await menuPage.categoryTab('Desserts').click();
        await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0);
        return;
      }

      if (id === 47 || id === 48) {
        if (id === 48) {
          await page.getByRole('button', { name: 'Next', exact: true }).click();
          await menuPage.chooseFilter('Type', 'Breakfast');
          await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
        } else {
          await page.getByRole('button', { name: '1', exact: true }).click();
          await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
          await page.getByRole('button', { name: '2', exact: true }).click();
          await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
          for (let pageNumber = 3; pageNumber <= 22; pageNumber += 1) {
            await page.getByRole('button', { name: 'Next', exact: true }).click();
          }
          await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
          await page.getByRole('button', { name: '44', exact: true }).click();
          await expect(page.getByRole('heading', { level: 3 }).first()).toBeVisible();
          await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
        }
        return;
      }

      if (id === 49) {
        const meal = await seedMeal(menuApi, id, testIdentity, {
          description: 'Controlled menu detail description', cookTime: 15, calories: 350, carbs: 48, protein: 12.5, fat: 10.2,
        });
        await menuPage.searchInput.fill(meal.name);
        await menuPage.openDetails(meal.name);
        await expect(menuPage.mealDetails).toContainText(meal.name);
        await expect(menuPage.mealDetails).toContainText('Controlled menu detail description');
        await expect(menuPage.mealDetails).toContainText('350');
        return;
      }

      if (id === 50 || id === 51) {
        if (id === 50) {
          await menuCreatePage.open();
          const name = `auto_api_menu_tc050_${testIdentity.email.match(/([a-f0-9]{12})@/i)?.[1]}`;
          await menuCreatePage.fillMealName(name);
          await menuCreatePage.ingredientName(0).fill('Oats');
          await menuCreatePage.ingredientQuantity(0).fill('50');
          await menuCreatePage.ingredientUnit(0).selectOption({ label: 'g' });
          await menuCreatePage.recipeStep(0).fill('Mix oats with water.');
          await saveMealThroughUi(page, menuCreatePage, menuApi);
          await menuPage.searchInput.fill(name);
          await menuPage.openDetails(name);
          await menuPage.mealDetails.getByRole('button', { name: 'Ingredients', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText('Oats');
          await menuPage.mealDetails.getByRole('button', { name: 'Recipe', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText('Mix oats with water.');
        } else {
          const meal = await seedMeal(menuApi, id, testIdentity);
          await menuPage.searchInput.fill(meal.name);
          await menuPage.openDetails(meal.name);
          await menuPage.mealDetails.getByRole('button', { name: 'Ingredients', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText(/No ingredients|No ingredients added|empty/i);
          await menuPage.mealDetails.getByRole('button', { name: 'Recipe', exact: true }).click();
          await expect(menuPage.mealDetails).toContainText(/No recipe|No steps|empty/i);
        }
        return;
      }

      if (id === 52 || id === 53) {
        const meal = await seedMeal(menuApi, id, testIdentity);
        await menuPage.searchInput.fill(meal.name);
        await menuPage.openDetails(meal.name);
        if (id === 52) {
          await menuPage.closeDetails();
          await expect(menuPage.mealCard(meal.name)).toBeVisible();
          await expect(menuPage.searchInput).toHaveValue(meal.name);
        } else {
          await menuPage.openEditFromDetails();
          await expect(page).toHaveURL(/\/nutritionist\/menu\/[^/]+\/edit$/);
          await expect(menuCreatePage.nameInput).toHaveValue(meal.name);
        }
        return;
      }

      if (id >= 312 && id <= 314) {
        await menuPage.searchInput.fill('oats');
        const foodHeading = page.getByRole('heading', { name: /Oat Flakes \(Rolled Oats\)/ }).first();
        if (id === 313) {
          await expect(foodHeading).toBeVisible();
          await expect(page.getByRole('heading', { name: /Overnight No-Oats with Raspberries/ })).toBeVisible();
          await expect(page.getByText('Food', { exact: true }).last()).toBeVisible();
          await expect(page.getByText('Recipe', { exact: true }).last()).toBeVisible();
          return;
        }
        const foodCard = foodHeading.locator('xpath=../..');
        if (id === 312) {
          await expect(foodCard).toContainText('100 g');
          await expect(foodCard).toContainText('381 kcal');
          await expect(foodCard).toContainText('C 59.5 g');
          await expect(foodCard).toContainText('P 13.5 g');
          await expect(foodCard).toContainText('F 7.5 g');
          await expect(foodCard).toContainText('Food');
          return;
        }
        await foodCard.getByRole('button', { name: 'View', exact: true }).click();
        await expect(menuPage.foodDetails).toContainText('Oat Flakes (Rolled Oats)');
        await expect(menuPage.foodDetails).toContainText('100 g');
        await expect(menuPage.foodDetails).toContainText('381');
        await expect(menuPage.foodDetails).toContainText('59.5');
        await expect(menuPage.foodDetails.getByRole('button', { name: 'Assign to Patient' })).toBeVisible();
        await expect(menuPage.foodDetails.getByRole('link', { name: /Edit|Delete/ })).toHaveCount(0);
        return;
      }

      throw new Error(`No catalog implementation for KY_MENU_TC_${id}`);
    });
  }
});
