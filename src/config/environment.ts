import { config } from 'dotenv';
import defaults from './environment.json';

config({ path: process.env.ENV_FILE || defaults.envFile, quiet: true });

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

const baseURL = new URL(process.env.BASE_URL || defaults.baseURL);
if (!['https:', 'http:'].includes(baseURL.protocol) || baseURL.username || baseURL.password) {
  throw new Error('BASE_URL must be an HTTP(S) URL without embedded credentials');
}
if (baseURL.pathname !== '/' || baseURL.search || baseURL.hash) {
  throw new Error('BASE_URL must be an origin without a path, query, or fragment');
}

const ci = Boolean(process.env.CI && process.env.CI !== 'false');
const mode = ci ? 'ci' : 'local';

export const environment = Object.freeze({
  baseURL: baseURL.origin,
  name: process.env.TEST_ENV || defaults.name,
  ci,
  headless: boolean('HEADLESS', defaults.headless[mode]),
  retries: defaults.retries[mode],
  workers: positiveInteger('WORKERS', defaults.workers),
  testTimeout: positiveInteger('TEST_TIMEOUT', defaults.testTimeout),
  expectTimeout: positiveInteger('EXPECT_TIMEOUT', defaults.expectTimeout),
  navigationTimeout: positiveInteger('NAVIGATION_TIMEOUT', defaults.navigationTimeout),
});
