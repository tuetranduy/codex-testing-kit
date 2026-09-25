import { test as base } from './base.fixture';
import { getCredentials } from '../config/credentials';
import { DashboardPage } from '../pages/dashboard.page';
import { MealPlanPage } from '../pages/meal-plan.page';
import { ProgressPage } from '../pages/progress.page';
import { PatientsPage } from '../pages/patients.page';
import { PatientFormPage } from '../pages/patient-form.page';
import { PatientDetailPage } from '../pages/patient-detail.page';

export const test = base.extend<{
  dashboardPage: DashboardPage;
  progressPage: ProgressPage;
  mealPlanPage: MealPlanPage;
  patientsPage: PatientsPage;
  patientFormPage: PatientFormPage;
  patientDetailPage: PatientDetailPage;
}>({
  dashboardPage: async ({ page, loginPage }, use) => {
    const { email, password } = getCredentials();
    await loginPage.open();
    await loginPage.signIn(email, password);
    await page.waitForURL('**/nutritionist/dashboard');
    await use(new DashboardPage(page));
  },
  progressPage: async ({ page }, use) => { await use(new ProgressPage(page)); },
  mealPlanPage: async ({ page }, use) => { await use(new MealPlanPage(page)); },
  patientsPage: async ({ page, dashboardPage }, use) => {
    await dashboardPage.patientsLink.click();
    const patientsPage = new PatientsPage(page);
    await patientsPage.waitUntilLoaded();
    await use(patientsPage);
  },
  patientFormPage: async ({ page, patientsPage }, use) => {
    await patientsPage.heading.waitFor({ state: 'visible' });
    await use(new PatientFormPage(page));
  },
  patientDetailPage: async ({ page, patientsPage }, use) => {
    await patientsPage.heading.waitFor({ state: 'visible' });
    await use(new PatientDetailPage(page));
  },
});

export { expect } from '@playwright/test';
