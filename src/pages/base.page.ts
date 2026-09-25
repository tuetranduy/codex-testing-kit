import { test, type Page } from '@playwright/test';

export abstract class BasePage {
  constructor(readonly page: Page) {}

  async navigate(path: string): Promise<void> {
    await test.step(`Navigate to ${path}`, async () => {
      await this.page.goto(path, { waitUntil: 'load' });
    });
  }
}
