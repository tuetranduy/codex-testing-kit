import { test, expect } from '../../fixtures/auth.fixture';
import type { PatientRecord } from '../../utils/patients-api';

function mailboxFor(testEmail: string): { mailbox: string; address: string; suffix: string } {
  const suffix = testEmail.match(/([a-f0-9]{12})@/i)?.[1];
  if (!suffix) throw new Error('Test identity email must include its traceable 12-character suffix');
  const mailbox = `kysana-patient-${suffix}`;
  return { mailbox, address: `${mailbox}@mailnesia.com`, suffix };
}

async function createMailnesiaPatient(
  patientsApi: import('../../utils/patients-api').PatientsApi,
  mailnesiaApi: import('../../utils/mailnesia-api').MailnesiaApi,
  testEmail: string,
): Promise<{ patient: PatientRecord; mailbox: string; suffix: string }> {
  const { mailbox, address, suffix } = mailboxFor(testEmail);
  mailnesiaApi.trackMailbox(mailbox);
  const patient = await patientsApi.create({ name: `QA Email ${suffix}`, email: address });
  return { patient, mailbox, suffix };
}

async function openComposer(
  patientsPage: import('../../pages/patients.page').PatientsPage,
  patientEmailPage: import('../../pages/patient-email.page').PatientEmailPage,
  patientName: string,
): Promise<void> {
  await patientsPage.open();
  await patientsPage.search(patientName);
  await expect(patientsPage.patientRow(patientName)).toBeVisible();
  await patientsPage.openSendEmail(patientName);
  await expect(patientEmailPage.heading).toBeVisible();
}

async function captureInitialInbox(
  mailnesiaApi: import('../../utils/mailnesia-api').MailnesiaApi,
  mailbox: string,
) {
  await expect.poll(async () => (await mailnesiaApi.listMessages(mailbox)).length, { timeout: 30_000 }).toBeGreaterThan(0);
  return mailnesiaApi.listMessages(mailbox);
}

test.describe('Patient Send Email @patients @email', () => {
  test('KY_PAT_TC_117 opens the email composer for the selected patient', async ({
    testIdentity, patientsApi, patientsPage, patientEmailPage, mailnesiaApi,
  }) => {
    const { patient, mailbox } = await createMailnesiaPatient(patientsApi, mailnesiaApi, testIdentity.email);
    const initialMessages = await captureInitialInbox(mailnesiaApi, mailbox);

    await openComposer(patientsPage, patientEmailPage, patient.name);
    await expect(patientEmailPage.recipientInput).toBeDisabled();
    await expect(patientEmailPage.recipientInput).toHaveValue(patient.email);
    await expect((await mailnesiaApi.listMessages(mailbox)).map(email => email.id)).toEqual(initialMessages.map(email => email.id));
    await patientEmailPage.cancelButton.click();
  });

  test('KY_PAT_TC_118 sends the composed email to the selected patient', async ({
    page, testIdentity, patientsApi, patientsPage, patientEmailPage, mailnesiaApi,
  }) => {
    test.setTimeout(120_000);
    const { patient, mailbox, suffix } = await createMailnesiaPatient(patientsApi, mailnesiaApi, testIdentity.email);
    const subject = `QA patient email ${suffix}`;
    const message = `Delivery verification ${suffix}`;
    await captureInitialInbox(mailnesiaApi, mailbox);

    await openComposer(patientsPage, patientEmailPage, patient.name);
    await expect(patientEmailPage.recipientInput).toHaveValue(patient.email);
    await patientEmailPage.fill(subject, message);
    await patientEmailPage.sendButton.click();

    await expect.poll(async () => {
      const messages = await mailnesiaApi.listMessages(mailbox);
      return messages.find(email => email.subject === subject)?.id;
    }, { timeout: 45_000, intervals: [1_000, 2_000, 3_000, 5_000] }).toBeDefined();

    const summary = (await mailnesiaApi.listMessages(mailbox)).find(email => email.subject === subject);
    expect(summary, 'Mailnesia should list the message sent from the patient composer').toBeDefined();
    const delivered = await mailnesiaApi.getMessage(mailbox, summary!.id);
    expect(delivered.subject).toBe(subject);
    expect(delivered.to).toContain(patient.email);
    expect(`${delivered.textPlain ?? ''}\n${delivered.textHtml ?? ''}`).toContain(message);
    await expect(patientEmailPage.sentMessage).toBeVisible();
    await expect(page).toHaveURL(/\/nutritionist\/clients\/?$/);
  });

  test('KY_PAT_TC_119 requires both a subject and message before sending', async ({
    testIdentity, patientsApi, patientsPage, patientEmailPage, mailnesiaApi,
  }) => {
    const { patient, mailbox } = await createMailnesiaPatient(patientsApi, mailnesiaApi, testIdentity.email);
    const initialMessages = await captureInitialInbox(mailnesiaApi, mailbox);

    await openComposer(patientsPage, patientEmailPage, patient.name);
    await patientEmailPage.sendButton.click();
    await expect((await mailnesiaApi.listMessages(mailbox)).map(email => email.id)).toEqual(initialMessages.map(email => email.id));
    await expect(patientEmailPage.missingFieldsMessage).toBeVisible();
  });
});
