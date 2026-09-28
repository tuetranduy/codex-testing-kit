import { test as base } from './base.fixture';
import { request as playwrightRequest } from '@playwright/test';
import { getCredentials } from '../config/credentials';
import { DashboardPage } from '../pages/dashboard.page';
import { MealPlanPage } from '../pages/meal-plan.page';
import { ProgressPage } from '../pages/progress.page';
import { PatientsPage } from '../pages/patients.page';
import { PatientFormPage } from '../pages/patient-form.page';
import { PatientDetailPage } from '../pages/patient-detail.page';
import { PatientsApi } from '../utils/patients-api';
import { MenuApi } from '../utils/menu-api';
import { patientIdentity } from '../utils/patient-data';
import { MenuPage } from '../pages/menu.page';
import { MenuCreatePage } from '../pages/menu-create.page';
import { AssignMealPage } from '../pages/assign-meal.page';
import { PatientEmailPage } from '../pages/patient-email.page';
import { MailnesiaApi } from '../utils/mailnesia-api';

export const test = base.extend<{
  dashboardPage: DashboardPage;
  progressPage: ProgressPage;
  mealPlanPage: MealPlanPage;
  patientsPage: PatientsPage;
  patientEmailPage: PatientEmailPage;
  patientFormPage: PatientFormPage;
  patientDetailPage: PatientDetailPage;
  patientsApi: PatientsApi;
  mailnesiaApi: MailnesiaApi;
  menuApi: MenuApi;
  menuPage: MenuPage;
  menuCreatePage: MenuCreatePage;
  assignMealPage: AssignMealPage;
  preparedPatient: { name: string; email: string };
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
  patientEmailPage: async ({ page }, use) => { await use(new PatientEmailPage(page)); },
  patientsApi: async ({ dashboardPage }, use) => {
    const patientsApi = new PatientsApi(dashboardPage.page.request);
    try {
      await use(patientsApi);
    } finally {
      await patientsApi.cleanup();
    }
  },
  mailnesiaApi: async ({}, use) => {
    const requestContext = await playwrightRequest.newContext({ timeout: 15_000 });
    try {
      const mailnesiaApi = new MailnesiaApi(requestContext);
      try {
        await use(mailnesiaApi);
      } finally {
        await mailnesiaApi.cleanup();
      }
    } finally {
      await requestContext.dispose();
    }
  },
  menuApi: async ({ dashboardPage }, use) => {
    const menuApi = new MenuApi(dashboardPage.page.request);
    try {
      await use(menuApi);
    } finally {
      await menuApi.cleanup();
    }
  },
  menuPage: async ({ page, dashboardPage }, use) => {
    await dashboardPage.menuLink.click();
    const menuPage = new MenuPage(page);
    await menuPage.heading.waitFor({ state: 'visible' });
    await use(menuPage);
  },
  menuCreatePage: async ({ page }, use) => { await use(new MenuCreatePage(page)); },
  assignMealPage: async ({ page }, use) => { await use(new AssignMealPage(page)); },
  preparedPatient: async ({ patientsApi, patientsPage, testIdentity }, use) => {
    const patient = patientIdentity(testIdentity.email);
    await patientsApi.create(patient);
    await patientsPage.open();
    await use(patient);
  },
});

export { expect } from '@playwright/test';
