import type { APIRequestContext } from '@playwright/test';

export type PatientRecord = {
  id: string;
  clientUserId?: string;
  uid: string;
  name: string;
  email: string;
  gender?: string;
  dietStyle?: string;
  carbs?: string;
  protein?: string;
  fat?: string;
  cal?: string;
  calories?: string;
  status?: string;
};

type PatientListResponse = { data: PatientRecord[] };
type PatientCreateResponse = { data: { id: string; uid: string; name: string; email: string } };

export class PatientsApi {
  private readonly createdIds = new Set<string>();

  constructor(private readonly request: APIRequestContext) {}

  async list(): Promise<PatientRecord[]> {
    const response = await this.request.get('/api/v1/nutritionist/clients');
    if (!response.ok()) throw new Error(`List patients failed: HTTP ${response.status()}`);
    const body = await response.json() as PatientListResponse;
    if (!Array.isArray(body.data)) throw new Error('List patients returned an invalid response');
    return body.data;
  }

  async create(patient: { name: string; email: string } & Record<string, unknown>): Promise<PatientRecord> {
    const response = await this.request.post('/api/v1/nutritionist/clients', {
      data: {
        avatar: null,
        language: 'en',
        autoTargets: false,
        dietStyle: 'everything',
        ...patient,
      },
    });
    if (!response.ok()) {
      const body = await response.json().catch(() => ({})) as { error?: string };
      throw new Error(`Create patient failed: HTTP ${response.status()}${body.error ? ` (${body.error})` : ''}`);
    }
    const body = await response.json() as PatientCreateResponse;
    if (!body.data?.id) throw new Error('Create patient returned no ID');
    this.createdIds.add(body.data.id);
    return body.data;
  }

  async remove(id: string): Promise<void> {
    const response = await this.request.delete(`/api/v1/nutritionist/clients/${encodeURIComponent(id)}/delete`);
    if (!response.ok() && response.status() !== 404) {
      throw new Error(`Remove patient failed: HTTP ${response.status()}`);
    }
    this.createdIds.delete(id);
  }

  async removeByEmail(email: string): Promise<void> {
    const patient = (await this.list()).find(record => record.email === email);
    if (patient) await this.remove(patient.clientUserId ?? patient.id);
  }

  async cleanup(): Promise<void> {
    const ids = [...this.createdIds];
    await Promise.all(ids.map(id => this.remove(id)));
  }
}
