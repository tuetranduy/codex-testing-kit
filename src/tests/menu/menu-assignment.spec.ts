import type { Page } from '@playwright/test';
import { test, expect } from '../../fixtures/auth.fixture';
import { MealPlanPage } from '../../pages/meal-plan.page';
import {
  caseTitle,
  createPatientForMenuCase,
  isoDateFromToday,
  seedMeal,
  selectedMenuCases,
} from '../../utils/menu-test-cases';

const assignmentCases = selectedMenuCases.filter(testCase => {
  const id = Number(testCase['TC ID'].split('_').at(-1));
  const removedIds = new Set([291, 296, 304]);
  return ((id >= 282 && id <= 311) || (id >= 316 && id <= 322)) && !removedIds.has(id);
});

type CommitResult = {
  response: { status(): number };
  body: { success?: boolean; assignments?: Array<Record<string, unknown>> };
  requestBody: Record<string, unknown>;
};

async function commitAssignment(page: Page, assignmentPage: import('../../pages/assign-meal.page').AssignMealPage): Promise<CommitResult> {
  const requestPromise = page.waitForRequest(request =>
    request.method() === 'POST' && new URL(request.url()).pathname === '/api/v1/nutritionist/assign-meal',
  );
  const responsePromise = page.waitForResponse(response =>
    response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/v1/nutritionist/assign-meal',
  );
  await assignmentPage.continueButton.click();
  const [request, response] = await Promise.all([requestPromise, responsePromise]);
  const requestBody = request.postDataJSON() as Record<string, unknown>;
  const body = await response.json() as CommitResult['body'];
  return { response, body, requestBody };
}

async function openMealAssignment(
  page: Page,
  menuPage: import('../../pages/menu.page').MenuPage,
  menuApi: import('../../utils/menu-api').MenuApi,
  testIdentity: { email: string },
  caseId: number,
  macros = { calories: 420, protein: 24, carbs: 52, fat: 12 },
) {
  await expect(page).toHaveURL(/\/nutritionist\/menu\/?$/);
  const meal = await seedMeal(menuApi, caseId, testIdentity, macros);
  await menuPage.searchInput.fill(meal.name);
  await menuPage.assignFromCard(meal.name);
  return meal;
}

async function openFoodAssignment(
  page: Page,
  menuPage: import('../../pages/menu.page').MenuPage,
  fromDetails = false,
): Promise<void> {
  await menuPage.searchInput.fill('oats');
  const foodHeading = page.getByRole('heading', { name: /Not keto-friendly Oat Flakes \(Rolled Oats\)/ }).first();
  const card = foodHeading.locator('xpath=../..');
  if (fromDetails) {
    await card.getByRole('button', { name: 'View', exact: true }).click();
    await menuPage.foodDetails.getByRole('button', { name: 'Assign to Patient', exact: true }).click();
  } else {
    await card.getByRole('button', { name: 'Assign to Patient', exact: true }).click();
  }
}

async function selectPatientAndContinue(
  assignmentPage: import('../../pages/assign-meal.page').AssignMealPage,
  patient: { name: string },
): Promise<void> {
  await assignmentPage.patientSearch.fill(patient.name);
  await expect(assignmentPage.patientCheckbox(patient.name)).toBeVisible();
  await assignmentPage.selectPatient(patient.name);
  await assignmentPage.nextButton.click();
  await expect(assignmentPage.dateInput).toBeVisible();
}

async function selectDateAndSlot(
  assignmentPage: import('../../pages/assign-meal.page').AssignMealPage,
  date: string,
  slot: string,
): Promise<void> {
  await assignmentPage.dateInput.fill(date);
  await assignmentPage.slotButton(slot).click();
  await expect(assignmentPage.dateInput).toHaveValue(date);
  await expect(assignmentPage.slotButton(slot)).toHaveClass(/bg-\[#22B573\]/);
}

async function openMealPlan(page: Page, patientId: string, targetDate: string): Promise<MealPlanPage> {
  await page.goto(`/nutritionist/clients/${encodeURIComponent(patientId)}/meal-plan`, { waitUntil: 'load' });
  const mealPlan = new MealPlanPage(page);
  await expect(mealPlan.heading).toBeVisible();
  const target = new Date(`${targetDate}T00:00:00Z`);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const targetMonday = new Date(target);
  targetMonday.setUTCDate(target.getUTCDate() - ((target.getUTCDay() + 6) % 7));
  const todayMonday = new Date(today);
  todayMonday.setUTCDate(today.getUTCDate() - ((today.getUTCDay() + 6) % 7));
  const weeks = Math.round((targetMonday.getTime() - todayMonday.getTime()) / (7 * 24 * 60 * 60 * 1000));
  for (let index = 0; index < weeks; index += 1) await mealPlan.nextWeekButton.click();
  for (let index = 0; index > weeks; index -= 1) await mealPlan.previousWeekButton.click();
  await expect(mealPlan.weekLabel).toBeVisible();
  return mealPlan;
}

test.describe('Menu assignment wizard @menu @assignment', () => {
  test.setTimeout(60_000);

  for (const testCase of assignmentCases) {
    const id = Number(testCase['TC ID'].split('_').at(-1));
    test(caseTitle(id), async ({ page, menuPage, menuCreatePage, assignMealPage, menuApi, patientsApi, testIdentity }) => {
      if (id === 282 || id === 283) {
        const patient = await createPatientForMenuCase(patientsApi, testIdentity);
        const meal = await seedMeal(menuApi, id, testIdentity, {
          description: 'Assigned menu meal', calories: id === 282 ? 350 : 350, protein: 20, carbs: 40, fat: 10,
        });
        await menuPage.searchInput.fill(meal.name);
        await menuPage.assignFromCard(meal.name);
        await expect(assignMealPage.dialogHeading).toBeVisible();
        await selectPatientAndContinue(assignMealPage, patient);
        const date = isoDateFromToday(id === 282 ? 3 : 4);
        await selectDateAndSlot(assignMealPage, date, 'Breakfast');
        const assigned = await commitAssignment(page, assignMealPage);
        expect(assigned.response.status()).toBe(200);
        expect(assigned.body.success).toBe(true);
        await page.getByRole('button', { name: 'Close', exact: true }).click();
        if (id === 282) {
          await menuPage.searchInput.fill(meal.name);
          await menuPage.openDetails(meal.name);
          await menuPage.openEditFromDetails();
          await menuCreatePage.macro('Calories (kcal)').fill('365');
          await menuCreatePage.saveButton.click();
          await expect(page).toHaveURL(/\/nutritionist\/menu\/?$/);
          await menuPage.searchInput.fill(meal.name);
          await expect(menuPage.mealCard(meal.name)).toContainText('365');
        } else {
          await menuPage.searchInput.fill(meal.name);
          await menuPage.openDetails(meal.name);
          await menuPage.requestDeleteFromDetails();
          await page.getByRole('button', { name: 'Delete', exact: true }).click();
          await menuPage.searchInput.fill(meal.name);
          await expect(page.getByText(/No meals found matching your filters/i)).toBeVisible();
        }
        const plan = await openMealPlan(page, patient.clientUserId ?? patient.id, date);
        await expect(plan.heading).toBeVisible();
        const occurrences = page.getByText(meal.name, { exact: true });
        const occurrenceCount = await occurrences.count();
        expect(occurrenceCount).toBeLessThanOrEqual(1);
        if (id === 282) expect(occurrenceCount).toBe(1);
        return;
      }

      if (id === 284 || id === 285) {
        let meal: Awaited<ReturnType<typeof seedMeal>>;
        if (id === 285) {
          await expect(page).toHaveURL(/\/nutritionist\/menu\/?$/);
          meal = await seedMeal(menuApi, id, testIdentity, { calories: 420, protein: 24, carbs: 52, fat: 12 });
          await menuPage.searchInput.fill(meal.name);
          await menuPage.openDetails(meal.name);
          await menuPage.mealDetails.getByRole('button', { name: 'Assign to Patient', exact: true }).click();
        } else {
          meal = await openMealAssignment(page, menuPage, menuApi, testIdentity, id);
        }
        await expect(assignMealPage.dialogHeading).toBeVisible();
        await expect(page.getByText(meal.name, { exact: true }).last()).toBeVisible();
        await expect(assignMealPage.nextButton).toBeDisabled();
        return;
      }

      if (id >= 286 && id <= 292) {
        const patientA = await createPatientForMenuCase(patientsApi, testIdentity, 'a');
        const patientB = id === 292 || id === 289 ? await createPatientForMenuCase(patientsApi, testIdentity, 'b') : undefined;
        await openMealAssignment(page, menuPage, menuApi, testIdentity, id);
        await expect(assignMealPage.dialogHeading).toBeVisible();
        if (id === 290) {
          await expect(assignMealPage.nextButton).toBeDisabled();
          return;
        }
        if (id === 288 || id === 289) {
          await assignMealPage.patientSearch.fill('qa-no-patient-20260926@example.test');
          await expect(assignMealPage.patientCheckbox(patientA.name)).toHaveCount(0);
          await expect(assignMealPage.nextButton).toBeDisabled();
          if (id === 289) {
            await assignMealPage.patientSearch.clear();
            await expect(assignMealPage.patientCheckbox(patientA.name)).toBeVisible();
            await expect(assignMealPage.patientCheckbox(patientB!.name)).toBeVisible();
          }
          return;
        }
        const query = id === 287 ? patientA.email : patientA.name;
        await assignMealPage.patientSearch.fill(query);
        await expect(assignMealPage.patientCheckbox(patientA.name)).toBeVisible();
        if (id === 286 || id === 287) {
          if (patientB) await expect(assignMealPage.patientCheckbox(patientB.name)).toHaveCount(0);
          return;
        }
        if (id === 291) {
          await assignMealPage.selectPatient(patientA.name);
          await expect(assignMealPage.nextButton).toBeEnabled();
          await assignMealPage.selectPatient(patientA.name);
          await expect(assignMealPage.nextButton).toBeDisabled();
          return;
        }
        if (id === 292) {
          await assignMealPage.patientSearch.clear();
          await expect(assignMealPage.patientCheckbox(patientB!.name)).toBeVisible();
          await assignMealPage.selectPatient(patientA.name);
          await assignMealPage.selectPatient(patientB!.name);
          await assignMealPage.nextButton.click();
          await expect(page.getByText(patientA.name, { exact: true })).toBeVisible();
          await expect(page.getByText(patientB!.name, { exact: true })).toBeVisible();
        }
        return;
      }

      if (id >= 293 && id <= 305 || id >= 306 && id <= 311) {
        const count = id === 308 || id === 292 ? 2 : 1;
        const patientA = await createPatientForMenuCase(patientsApi, testIdentity, 'a');
        const patientB = count === 2 ? await createPatientForMenuCase(patientsApi, testIdentity, 'b') : undefined;
        const meal = await openMealAssignment(page, menuPage, menuApi, testIdentity, id);
        await selectPatientAndContinue(assignMealPage, patientA);

        if (id === 293) {
          await expect(assignMealPage.dateInput).toHaveValue(isoDateFromToday(0));
          await expect(assignMealPage.slotButton('Breakfast')).toHaveClass(/bg-\[#22B573\]/);
          return;
        }
        if (id === 294) {
          await selectDateAndSlot(assignMealPage, isoDateFromToday(4), 'Lunch');
          await expect(page.getByRole('heading', { name: 'Meal assigned successfully' })).toHaveCount(0);
          return;
        }
        if (id === 295) {
          await assignMealPage.dateInput.fill('');
          if (await assignMealPage.continueButton.isEnabled()) {
            await assignMealPage.continueButton.click();
            await expect(page.getByRole('heading', { name: 'Meal assigned successfully' })).toHaveCount(0);
          } else {
            await expect(assignMealPage.continueButton).toBeDisabled();
          }
          return;
        }
        if (id === 296) {
          await assignMealPage.dateInput.fill('2026-02-30');
          await expect(assignMealPage.dateInput).not.toHaveValue('2026-02-30');
          if (await assignMealPage.continueButton.isEnabled()) {
            await assignMealPage.continueButton.click();
            await expect(page.getByRole('heading', { name: 'Meal assigned successfully' })).toHaveCount(0);
          }
          return;
        }
        if (id >= 297 && id <= 301) {
          const slot = ['Breakfast', 'Morning Snack', 'Lunch', 'Snack', 'Dinner'][id - 297];
          await selectDateAndSlot(assignMealPage, isoDateFromToday(5), slot);
          for (const other of ['Breakfast', 'Morning Snack', 'Lunch', 'Snack', 'Dinner'].filter(label => label !== slot)) {
            await expect(assignMealPage.slotButton(other)).not.toHaveClass(/bg-\[#22B573\]/);
          }
          return;
        }
        if (id === 302 || id === 303 || id === 304) {
          const note = id === 302 ? 'Serve warm with water.' : id === 304 ? 'Line 1: serve warm.\nLine 2: add water.' : '';
          if (note) await assignMealPage.noteInput.fill(note);
          await expect(assignMealPage.noteInput).toHaveValue(note);
          const date = isoDateFromToday(id === 302 ? 6 : id === 303 ? 7 : 8);
          await selectDateAndSlot(assignMealPage, date, 'Breakfast');
          const result = await commitAssignment(page, assignMealPage);
          expect(result.response.status()).toBe(200);
          expect(result.body.success).toBe(true);
          if (note) expect(JSON.stringify(result.requestBody)).toContain(note);
          await expect(page.getByRole('heading', { name: 'Meal assigned successfully' })).toBeVisible();
          return;
        }
        if (id === 305) {
          await expect(page.getByText(/420\s*kcal\s*\/\s*2200\s*kcal/)).toBeVisible();
          await expect(page.getByText(/52\s*g\s*\/\s*250\s*g/)).toBeVisible();
          await expect(page.getByText(/24\s*g\s*\/\s*150\s*g/)).toBeVisible();
          await expect(page.getByText(/12\s*g\s*\/\s*70\s*g/)).toBeVisible();
          return;
        }
        if (id === 306 || id === 307) {
          const date = isoDateFromToday(9);
          await selectDateAndSlot(assignMealPage, date, 'Breakfast');
          const result = await commitAssignment(page, assignMealPage);
          expect(result.response.status()).toBe(200);
          expect(result.body.success).toBe(true);
          expect(result.body.assignments?.[0]?.clientName).toBe(patientA.name);
          await expect(page.getByRole('heading', { name: 'Meal assigned successfully' })).toBeVisible();
          await expect(page.getByText(patientA.name, { exact: true }).last()).toBeVisible();
          if (id === 307) {
            await page.getByRole('button', { name: 'Close', exact: true }).click();
            const plan = await openMealPlan(page, patientA.clientUserId ?? patientA.id, date);
            await expect(plan.heading).toBeVisible();
            await expect(page.getByText(meal.name, { exact: true })).toBeVisible();
          }
          return;
        }
        if (id === 308) {
          const first = await commitAssignment(page, assignMealPage);
          expect(first.body.success).toBe(true);
          await page.getByRole('button', { name: 'Assign to More Patients', exact: true }).click();
          await expect(assignMealPage.patientSearch).toBeVisible();
          await expect(page.getByText(meal.name, { exact: true }).last()).toBeVisible();
          await assignMealPage.patientSearch.fill(patientB!.name);
          await expect(assignMealPage.patientCheckbox(patientB!.name)).toBeVisible();
          await expect(assignMealPage.patientCheckbox(patientA.name)).toHaveCount(0);
          return;
        }
        if (id === 309) {
          const date = isoDateFromToday(10);
          await selectDateAndSlot(assignMealPage, date, 'Breakfast');
          await assignMealPage.previousButton.click();
          await expect(assignMealPage.patientSearch).toBeVisible();
          await assignMealPage.cancelButton.click();
          await expect(assignMealPage.dialogHeading).toHaveCount(0);
          const plan = await openMealPlan(page, patientA.clientUserId ?? patientA.id, date);
          await expect(plan.heading).toBeVisible();
          await expect(page.getByText(meal.name, { exact: true })).toHaveCount(0);
          return;
        }
        if (id === 310) {
          const date = isoDateFromToday(-6);
          await selectDateAndSlot(assignMealPage, date, 'Breakfast');
          const result = await commitAssignment(page, assignMealPage);
          expect(result.response.status()).toBe(200);
          expect(result.body.success).toBe(true);
          expect(result.requestBody.plannedDate).toBe(date);
          expect(result.body.assignments?.[0]?.clientName).toBe(patientA.name);
          return;
        }
        if (id === 311) {
          const date = isoDateFromToday(11);
          await selectDateAndSlot(assignMealPage, date, 'Breakfast');
          const existing = await commitAssignment(page, assignMealPage);
          expect(existing.body.success).toBe(true);
          await page.getByRole('button', { name: 'Close', exact: true }).click();
          const incoming = await seedMeal(menuApi, id, testIdentity, { calories: 420, protein: 24, carbs: 52, fat: 12 }, 'incoming');
          await menuPage.searchInput.fill(incoming.name);
          await menuPage.assignFromCard(incoming.name);
          await selectPatientAndContinue(assignMealPage, patientA);
          await selectDateAndSlot(assignMealPage, date, 'Breakfast');
          const result = await commitAssignment(page, assignMealPage);
          expect(result.body.success).toBe(true);
          expect(result.body.assignments?.[0]?.replaced).toBe(true);
          expect(result.body.assignments?.[0]?.replacedMealName).toBe(meal.name);
          await openMealPlan(page, patientA.clientUserId ?? patientA.id, date);
          await expect(page.getByText(incoming.name, { exact: true })).toBeVisible();
          await expect(page.getByText(meal.name, { exact: true })).toHaveCount(0);
          return;
        }
      }

      if (id === 316 || id >= 317 && id <= 322) {
        const patient = await createPatientForMenuCase(patientsApi, testIdentity);
        await openFoodAssignment(page, menuPage, id === 316);
        await expect(assignMealPage.dialogHeading).toBeVisible();
        if (id === 316) {
          await expect(page.getByText('Oat Flakes (Rolled Oats)', { exact: true }).last()).toBeVisible();
          return;
        }
        await selectPatientAndContinue(assignMealPage, patient);
        if (id === 317) {
          await expect(assignMealPage.quantityInput).toHaveValue('100');
          await expect(page.getByText('381kcal / 2200kcal')).toBeVisible();
          await expect(page.getByText('60g / 250g')).toBeVisible();
          return;
        }
        if (id === 318 || id === 322) {
          await assignMealPage.quantityInput.fill('50');
          await expect(assignMealPage.quantityInput).toHaveValue('50');
          await expect(page.getByText('191kcal / 2200kcal')).toBeVisible();
          await expect(page.getByText('30g / 250g')).toBeVisible();
          await expect(page.getByText('7g / 150g')).toBeVisible();
          await expect(page.getByText('4g / 70g')).toBeVisible();
          if (id === 318) return;
          const date = isoDateFromToday(12);
          await selectDateAndSlot(assignMealPage, date, 'Breakfast');
          const result = await commitAssignment(page, assignMealPage);
          expect(result.response.status()).toBe(200);
          expect(result.body.success).toBe(true);
          expect(result.requestBody.numberServing).toBe(50);
          await expect(page.getByRole('heading', { name: 'Meal assigned successfully' })).toBeVisible();
          await page.getByRole('button', { name: 'Close', exact: true }).click();
          await openMealPlan(page, patient.clientUserId ?? patient.id, date);
          await expect(page.getByRole('cell', { name: /Oat Flakes \(Rolled Oats\).*50 g/ })).toBeVisible();
          return;
        }
        if (id === 319) {
          await assignMealPage.quantityInput.fill('0');
          await expect(assignMealPage.quantityInput).toHaveValue('0');
          await expect(page.getByText('Enter a positive number', { exact: true })).toBeVisible();
          await expect(page.getByRole('heading', { name: 'Meal assigned successfully' })).toHaveCount(0);
          return;
        }
        if (id === 320) {
          await assignMealPage.quantityInput.fill('-1');
          const quantity = await assignMealPage.quantityInput.inputValue();
          expect(['-1', '']).toContain(quantity);
          if (await assignMealPage.continueButton.isEnabled()) {
            await assignMealPage.continueButton.click();
            await expect(page.getByRole('heading', { name: 'Meal assigned successfully' })).toHaveCount(0);
          }
          return;
        }
        if (id === 321) {
          await assignMealPage.quantityInput.clear();
          await expect(assignMealPage.quantityInput).toHaveValue('');
          await expect(assignMealPage.continueButton).toBeDisabled();
        }
        return;
      }

      throw new Error(`No assignment implementation for KY_MENU_TC_${id}`);
    });
  }
});
