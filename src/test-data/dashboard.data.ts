export const dashboardDatasetA = Object.freeze({
  summary: Object.freeze({
    week: Object.freeze({ subtitle: 'Practice summary for this week', trend: '+ 200 %' }),
    month: Object.freeze({ subtitle: 'Practice summary for this month', trend: '+ 100 %' }),
    year: Object.freeze({ subtitle: 'Practice summary for this year', trend: '+ 100 %' }),
  }),
  patients: Object.freeze([
    Object.freeze({ name: 'Max Mustermann', gender: 'Unknown', adherence: '0%', carbohydrates: '0g', protein: '0g', fat: '0g', calories: '0kcal', lastLogged: 'Never' }),
    Object.freeze({ name: 'Sophie', gender: 'Female', adherence: '0%', carbohydrates: '20g', protein: '135g', fat: '168g', calories: '2160kcal', lastLogged: 'Never' }),
    Object.freeze({ name: 'tue', gender: 'Male', adherence: '0%', carbohydrates: '30g', protein: '0g', fat: '0g', calories: '0kcal', lastLogged: 'Never' }),
  ]),
  headers: Object.freeze(['Full Name', 'Gender', 'Adherence', 'Carbohydrates', 'Protein', 'Fat', 'Cal', 'Last logged', 'Action']),
});

export const dashboardDatasetB = Object.freeze({
  patients: Object.freeze([
    Object.freeze({ name: 'Patient Alpha', uid: 'KTEST-001', gender: 'Female', adherence: '0%', carbohydrates: '0g', protein: '0g', fat: '0g', calories: '0kcal', lastLogged: 'Never' }),
    Object.freeze({ name: 'Patient Beta', uid: 'KTEST-002', gender: 'Male', adherence: '50%', carbohydrates: '20g', protein: '40g', fat: '30g', calories: '1500kcal', lastLogged: 'Sep 23, 2026' }),
    Object.freeze({ name: 'Patient Gamma', uid: 'KTEST-003', gender: 'Unknown', adherence: '100%', carbohydrates: '40g', protein: '80g', fat: '60g', calories: '2200kcal', lastLogged: 'Sep 24, 2026' }),
  ]),
});

export const dashboardDatasetCPatientNames = Object.freeze(
  Array.from({ length: 21 }, (_, index) => `Patient ${String(index + 1).padStart(3, '0')}`),
);
