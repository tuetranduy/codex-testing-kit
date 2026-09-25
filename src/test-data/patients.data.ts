import { resolve } from 'node:path';

export const patientsLiveFixture = Object.freeze([
  Object.freeze({ name: 'Max Mustermann', gender: 'Unknown', dietStyle: 'All', email: 's.reyer@dinnova.ch', carbs: '0g', protein: '0g', fat: '0g', calories: '0kcal' }),
  Object.freeze({ name: 'Sophie', gender: 'Female', dietStyle: 'Vegan', email: 'sophie-reyer@t-online.de', carbs: '20g', protein: '135g', fat: '168g', calories: '2160kcal' }),
  Object.freeze({ name: 'tue', gender: 'Male', dietStyle: 'All', email: 'tueqa@mailinator.com', carbs: '30g', protein: '0g', fat: '0g', calories: '0kcal' }),
]);

export const patientsControlledFixtureB = Object.freeze([
  Object.freeze({ name: 'Patient Alpha', uid: 'KTEST-001', gender: 'Female', dietStyle: 'Vegetarian', carbs: 0, protein: 0, fat: 0, calories: 0 }),
  Object.freeze({ name: 'Patient Beta', uid: 'KTEST-002', gender: 'Male', dietStyle: 'All', carbs: 20, protein: 40, fat: 30, calories: 1500 }),
  Object.freeze({ name: 'Patient Gamma', uid: 'KTEST-003', gender: 'Unknown', dietStyle: 'Vegan', carbs: 40, protein: 80, fat: 60, calories: 2200 }),
]);

export const patientsControlledFixtureCPatientNames = Object.freeze(
  Array.from({ length: 21 }, (_, index) => `Patient ${String(index + 1).padStart(3, '0')}`),
);

export function patientIdentity(email: string): { name: string; email: string } {
  const suffix = email.match(/([a-f0-9]{12})@/i)?.[1];
  if (!suffix) throw new Error('Test identity email must end with a 12-character traceable suffix');
  return { name: `Auto Patient ${suffix}`, email };
}

export function patientAvatarPath(kind: 'jpeg' | 'png'): string {
  return resolve(process.cwd(), `test-data/patients/qa-avatar.${kind === 'jpeg' ? 'jpg' : 'png'}`);
}

export function patientBoundaryData(testTitle: string) {
  const suffix = testTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20);
  return Object.freeze({
    blank: '',
    spaces: '   ',
    invalidEmailNoAt: 'qa-patient.example.test',
    invalidEmailNoDomain: 'qa-patient@',
    unicodeName: 'Nguyễn Thị Ánh',
    traceNote: `Care note ${suffix}`,
  });
}
