import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class PasswordResetPage extends BasePage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly sendOtpButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Reset your password', exact: true });
    this.emailInput = page.getByRole('textbox', { name: 'Email Address', exact: true });
    this.sendOtpButton = page.getByRole('button', { name: 'Send OTP', exact: true });
  }
}
