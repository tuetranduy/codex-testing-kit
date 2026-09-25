import { createHash, randomUUID } from 'node:crypto';

export function createTestIdentity(testName: string, seed: string = randomUUID()) {
  const label = testName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24);
  const suffix = createHash('sha256').update(`${testName}:${seed}`).digest('hex').slice(0, 12);
  return { email: `auto_${label}_${suffix}@example.invalid` };
}
