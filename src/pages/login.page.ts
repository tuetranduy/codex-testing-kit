import { test, type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly registrationLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Sign In to your account', exact: true });
    this.emailInput = page.getByRole('textbox', { name: 'Email Address', exact: true });
    this.passwordInput = page.getByLabel('Password', { exact: true });
    this.signInButton = page.getByRole('button', { name: 'Sign In', exact: true });
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot password?', exact: true });
    this.registrationLink = page.getByRole('link', { name: 'Register as a certified nutritionist', exact: true });
  }

  async open(): Promise<void> {
    await this.navigate('/');
    await this.heading.waitFor({ state: 'visible' });
  }

  async enterEmail(email: string): Promise<void> {
    await test.step('Enter email address', async () => { await this.emailInput.fill(email); });
  }

  async submit(): Promise<void> {
    await test.step('Submit sign-in form', async () => { await this.signInButton.click(); });
  }

  async openPasswordReset(): Promise<void> {
    await test.step('Open password reset', async () => { await this.forgotPasswordLink.click(); });
  }

  async signIn(email: string, password: string): Promise<void> {
    await test.step('Sign in with the configured test account', async () => {
      await this.emailInput.fill(email);
      await this.passwordInput.fill(password);
      await this.signInButton.click();
    });
  }
}
