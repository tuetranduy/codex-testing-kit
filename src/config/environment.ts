import { config } from 'dotenv';

config({ path: process.env.ENV_FILE || '.env', quiet: true });

function positiveInteger(name: string, fallback: number): number {
  const value = process.env[name];
  if (value === undefined) return fallback;
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new Error(`${name} must be a positive integer`);
  }
  return Number(value);
}

function boolean(name: string, fallback: boolean): boolean {
  const value = process.env[name];
  if (value === undefined) return fallback;
  if (value !== 'true' && value !== 'false') throw new Error(`${name} must be true or false`);
  return value === 'true';
}

const baseURL = new URL(process.env.BASE_URL || 'https://dashboard.kysana.health');
if (!['https:', 'http:'].includes(baseURL.protocol) || baseURL.username || baseURL.password) {
  throw new Error('BASE_URL must be an HTTP(S) URL without embedded credentials');
}
if (baseURL.pathname !== '/' || baseURL.search || baseURL.hash) {
  throw new Error('BASE_URL must be an origin without a path, query, or fragment');
}

export const environment = Object.freeze({
  baseURL: baseURL.origin,
  name: process.env.TEST_ENV || 'production',
  ci: Boolean(process.env.CI && process.env.CI !== 'false'),
  headless: boolean('HEADLESS', Boolean(process.env.CI && process.env.CI !== 'false')),
  workers: positiveInteger('WORKERS', 1),
  testTimeout: positiveInteger('TEST_TIMEOUT', 30_000),
  expectTimeout: positiveInteger('EXPECT_TIMEOUT', 10_000),
  navigationTimeout: positiveInteger('NAVIGATION_TIMEOUT', 30_000),
});
