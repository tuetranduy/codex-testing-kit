import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { PasswordResetPage } from '../pages/password-reset.page';
import { createTestIdentity } from '../utils/test-data';

type Fixtures = {
  loginPage: LoginPage;
  passwordResetPage: PasswordResetPage;
  testIdentity: ReturnType<typeof createTestIdentity>;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  passwordResetPage: async ({ page }, use) => { await use(new PasswordResetPage(page)); },
  testIdentity: async ({}, use, testInfo) => {
    await use(createTestIdentity(testInfo.title));
  },
});

export { expect } from '@playwright/test';
