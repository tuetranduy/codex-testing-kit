import { defineConfig, devices } from '@playwright/test';
import { environment } from './src/config/environment';

export default defineConfig({
  testDir: './src/tests',
  outputDir: 'test-results',
  globalSetup: './src/config/global-setup.ts',
  fullyParallel: false,
  forbidOnly: environment.ci,
  retries: environment.ci ? 1 : 0,
  workers: environment.workers,
  timeout: environment.testTimeout,
  expect: { timeout: environment.expectTimeout },
  reporter: [
    ['./src/utils/redacting-reporter.ts'],
    ['list'],
    ['html', { outputFolder: 'reports/playwright', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
    ['allure-playwright', {
      resultsDir: 'reports/allure-results',
      detail: true,
      environmentInfo: { environment: environment.name, base_url: environment.baseURL },
    }],
  ],
  use: {
    baseURL: environment.baseURL,
    headless: environment.headless,
    locale: 'en-US',
    actionTimeout: environment.expectTimeout,
    navigationTimeout: environment.navigationTimeout,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{
    name: 'chromium',
    testIgnore: ['**/dashboard/**', '**/patients/**'],
    use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
  }, {
    name: 'authenticated',
    testMatch: ['**/dashboard/**', '**/patients/**'],
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width: 1920, height: 1080 },
      trace: 'off',
      video: 'off',
    },
  }],
});
