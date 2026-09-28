import type { Locator, Page } from '@playwright/test';

export class PatientEmailPage {
  readonly heading: Locator;
  readonly recipientInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly sendButton: Locator;
  readonly cancelButton: Locator;
  readonly missingFieldsMessage: Locator;
  readonly sentMessage: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { name: 'Compose Email', exact: true });
    this.recipientInput = page.getByText('Recipient', { exact: true }).locator('..').getByRole('textbox');
    this.subjectInput = page.getByPlaceholder('What is this email about?', { exact: true });
    this.messageInput = page.getByPlaceholder('Type your message here...', { exact: true });
    this.sendButton = page.getByRole('button', { name: 'Send', exact: true });
    this.cancelButton = page.getByRole('button', { name: 'Cancel', exact: true });
    this.missingFieldsMessage = page.getByText('Please enter a subject and message.', { exact: true });
    this.sentMessage = page.getByText('Email sent', { exact: true });
  }

  async fill(subject: string, message: string): Promise<void> {
    await this.subjectInput.fill(subject);
    await this.messageInput.fill(message);
  }
}
