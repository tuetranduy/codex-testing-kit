import { resolve } from 'node:path';
import patientsData from '../../test-data/patients.json';

export function patientIdentity(email: string): { name: string; email: string } {
  const suffix = email.match(/([a-f0-9]{12})@/i)?.[1];
  if (!suffix) throw new Error('Test identity email must end with a 12-character traceable suffix');
  return { name: `${patientsData.identityNamePrefix}${suffix}`, email };
}

export function patientAvatarPath(kind: keyof typeof patientsData.avatarFiles): string {
  return resolve(process.cwd(), 'test-data/patients', patientsData.avatarFiles[kind]);
}

export function patientBoundaryData(testTitle: string) {
  const suffix = testTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20);
  const { traceNotePrefix, ...boundary } = patientsData.boundary;
  return Object.freeze({ ...boundary, traceNote: `${traceNotePrefix}${suffix}` });
}
