import menuCases from '../../manual-tests/menu_rbt_step5_cases.json';
import type { Page } from '@playwright/test';
import type { MenuApi, MenuMealInput } from './menu-api';
import type { MenuCreatePage } from '../pages/menu-create.page';

export type MenuManualCase = {
  'TC ID': string;
  'Test Title': string;
  Priority: string;
  'Risk Level': string;
  'Pre-Condition': string;
  'Test Steps': string[];
  'Expected Result': string[];
  'Test Data': string;
};

const allCases = menuCases as MenuManualCase[];

export const selectedMenuCases = allCases.filter(testCase =>
  ['Critical', 'High', 'Medium'].includes(testCase.Priority),
);

if (selectedMenuCases.length !== 320) {
  throw new Error(`Expected 320 Critical, High, and Medium Menu cases; found ${selectedMenuCases.length}`);
}

export function menuCase(id: number): MenuManualCase {
  const tcId = `KY_MENU_TC_${String(id).padStart(3, '0')}`;
  const found = selectedMenuCases.find(testCase => testCase['TC ID'] === tcId);
  if (!found) throw new Error(`No selected manual test case found for ${tcId}`);
  return found;
}

export function traceSuffix(testIdentity: { email: string }): string {
  return testIdentity.email.match(/([a-f0-9]{12})@/i)?.[1] ?? Date.now().toString(36);
}

export function testMealName(id: number, testIdentity: { email: string }, suffix = ''): string {
  return `auto_api_menu_tc${String(id).padStart(3, '0')}_${traceSuffix(testIdentity)}${suffix ? `_${suffix}` : ''}`;
}

export async function seedMeal(
  api: MenuApi,
  id: number,
  testIdentity: { email: string },
  overrides: Partial<MenuMealInput> = {},
  suffix = '',
): Promise<{ id: string; name: string }> {
  const name = testMealName(id, testIdentity, suffix);
  const result = await api.create({ name, ...overrides });
  return { ...result, name };
}

export async function saveMealThroughUi(page: Page, form: MenuCreatePage, api: MenuApi): Promise<string> {
  const responsePromise = page.waitForResponse(response => {
    const request = response.request();
    return request.method() === 'POST' && new URL(response.url()).pathname === '/api/v1/nutritionist/meals';
  });
  await form.saveButton.click();
  const response = await responsePromise;
  const body = await response.json().catch(() => ({})) as { data?: { id?: string }; message?: string };
  if (!response.ok() || !body.data?.id) {
    throw new Error(`Save Meal failed: HTTP ${response.status()}${body.message ? ` (${body.message})` : ''}`);
  }
  api.track(body.data.id);
  return body.data.id;
}

export async function saveNamedMealThroughUi(
  page: Page,
  form: MenuCreatePage,
  api: MenuApi,
  id: number,
  testIdentity: { email: string },
  overrides: Partial<MenuMealInput> = {},
): Promise<{ id: string; name: string }> {
  const name = testMealName(id, testIdentity);
  await form.open();
  await form.fillMealName(name);
  if (overrides.description !== undefined) await form.descriptionInput.fill(overrides.description);
  if (overrides.cookTime !== undefined) await form.cookTimeInput.fill(String(overrides.cookTime));
  if (overrides.servings !== undefined) await form.servingSizeInput.fill(String(overrides.servings));
  if (overrides.category !== undefined) await form.selectCategory(overrides.category);
  if (overrides.calories !== undefined) await form.macro('Calories (kcal)').fill(String(overrides.calories));
  if (overrides.protein !== undefined) await form.macro('Protein (g)').fill(String(overrides.protein));
  if (overrides.carbs !== undefined) await form.macro('Carbs (g)').fill(String(overrides.carbs));
  if (overrides.fat !== undefined) await form.macro('Fat (g)').fill(String(overrides.fat));
  if (overrides.visibility === 'public' || overrides.visibility === 'private') {
    await form.selectVisibility(overrides.visibility === 'public' ? 'Public' : 'Private');
  }
  const mealId = await saveMealThroughUi(page, form, api);
  return { id: mealId, name };
}

export async function createPatientForMenuCase(
  patientsApi: import('./patients-api').PatientsApi,
  testIdentity: { email: string },
  suffix = 'a',
) {
  const trace = traceSuffix(testIdentity);
  const email = suffix === 'a' ? testIdentity.email : testIdentity.email.replace('@', `-${suffix}@`);
  return patientsApi.create({
    name: `auto_menu_patient_${suffix}_${trace}`,
    email,
    gender: 'Female',
    dietStyle: 'everything',
    dailyCalorieTarget: 2200,
    carbsTarget: 250,
    proteinTarget: 150,
    fatTarget: 70,
  });
}

export function isoDateFromToday(offsetDays: number): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export function caseTitle(id: number): string {
  const testCase = menuCase(id);
  return `${testCase['TC ID']} ${testCase['Test Title']}`;
}
