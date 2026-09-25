import { rm } from 'node:fs/promises';
import { resolve } from 'node:path';

export default async function globalSetup(): Promise<void> {
  await rm(resolve(__dirname, '../../reports/allure-results'), { recursive: true, force: true });
}
