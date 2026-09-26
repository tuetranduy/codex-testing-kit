import { PatientsApi, type PatientRecord } from './patients-api';

export async function seedSortingPatients(api: PatientsApi, identityEmail: string): Promise<PatientRecord[]> {
  const suffix = identityEmail.split('@')[0].slice(-12);
  const alpha = await api.create({
    name: `Auto Sort Alpha ${suffix}`,
    email: identityEmail.replace('@', '-alpha@'),
    gender: 'Female',
    dietStyle: 'vegetarian',
    dailyCalorieTarget: 1000,
    carbsTarget: 10,
    proteinTarget: 10,
    fatTarget: 10,
  });
  const beta = await api.create({
    name: `Auto Sort Beta ${suffix}`,
    email: identityEmail.replace('@', '-beta@'),
    gender: 'Male',
    dietStyle: 'vegan',
    dailyCalorieTarget: 3000,
    carbsTarget: 100,
    proteinTarget: 200,
    fatTarget: 200,
  });
  return [alpha, beta];
}
