import { test, expect } from '../../fixtures/base.fixture';
import invalidEmails from '../../../test-data/invalid-emails.json';

test.describe('Public sign-in @smoke', () => {
  test.beforeEach(async ({ loginPage }) => { await loginPage.open(); });

  test('redirects signed-out visitors to the sign-in form', async ({ page, loginPage }) => {
    await expect(page, 'Signed-out root navigation must reach sign-in').toHaveURL(/\/signin\/?$/);
    await expect(loginPage.heading).toBeVisible();
    await expect(loginPage.emailInput).toBeEditable();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.signInButton).toBeEnabled();
    await expect(loginPage.registrationLink).toHaveAttribute('href', '/signup');
  });

  test('requires an email before submission', async ({ page, loginPage }) => {
    await loginPage.submit();
    await expect(loginPage.emailInput).toHaveJSProperty('required', true);
    await expect.poll(() => loginPage.emailInput.evaluate((input: HTMLInputElement) => input.validity.valueMissing), {
      message: 'Empty email must be rejected by native form validation',
    }).toBe(true);
    await expect(loginPage.emailInput).toBeFocused();
    await expect(page).toHaveURL(/\/signin\/?$/);
  });

  test('requires a password when email is provided', async ({ page, loginPage, testIdentity }) => {
    await loginPage.enterEmail(testIdentity.email);
    await loginPage.submit();
    await expect(loginPage.passwordInput).toHaveJSProperty('required', true);
    await expect.poll(() => loginPage.passwordInput.evaluate((input: HTMLInputElement) => input.validity.valueMissing), {
      message: 'Empty password must be rejected by native form validation',
    }).toBe(true);
    await expect(loginPage.passwordInput).toBeFocused();
    await expect(page).toHaveURL(/\/signin\/?$/);
  });

  for (const scenario of invalidEmails) {
    test(`rejects malformed email: ${scenario.name}`, async ({ page, loginPage }) => {
      await loginPage.enterEmail(scenario.email);
      await loginPage.submit();
      await expect.poll(() => loginPage.emailInput.evaluate((input: HTMLInputElement) => input.validity.typeMismatch), {
        message: 'Malformed email must fail native email validation',
      }).toBe(true);
      await expect(loginPage.emailInput).toBeFocused();
      await expect(page).toHaveURL(/\/signin\/?$/);
    });
  }

  test('opens password reset from sign-in', async ({ page, loginPage, passwordResetPage }) => {
    await loginPage.openPasswordReset();
    await expect(page).toHaveURL(/\/forgot-password\/?$/);
    await expect(passwordResetPage.heading).toBeVisible();
    await expect(passwordResetPage.emailInput).toBeEditable();
    await expect(passwordResetPage.sendOtpButton).toBeVisible();
  });
});
