import type { APIRequestContext } from '@playwright/test';

export type MailnesiaMessageSummary = {
  id: number | string;
  date: string;
  from: string;
  to: string;
  subject: string;
};

export type MailnesiaMessage = MailnesiaMessageSummary & {
  textPlain?: string;
  textHtml?: string;
};

export class MailnesiaApi {
  private readonly baseUrl = 'https://m.mailnesia.com/api';
  private readonly trackedMailboxes = new Set<string>();

  constructor(private readonly request: APIRequestContext) {}

  trackMailbox(mailbox: string): void {
    this.trackedMailboxes.add(mailbox);
  }

  async listMessages(mailbox: string): Promise<MailnesiaMessageSummary[]> {
    const response = await this.request.get(`${this.baseUrl}/mailbox/${encodeURIComponent(mailbox)}`);
    if (!response.ok()) throw new Error(`Mailnesia inbox request failed: HTTP ${response.status()}`);
    const body: unknown = await response.json();
    if (!Array.isArray(body)) throw new Error('Mailnesia inbox returned an invalid response');
    return body as MailnesiaMessageSummary[];
  }

  async getMessage(mailbox: string, messageId: number | string): Promise<MailnesiaMessage> {
    const response = await this.request.get(
      `${this.baseUrl}/mailbox/${encodeURIComponent(mailbox)}/${encodeURIComponent(String(messageId))}`,
    );
    if (!response.ok()) throw new Error(`Mailnesia message request failed: HTTP ${response.status()}`);
    const body: unknown = await response.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new Error('Mailnesia message returned an invalid response');
    }
    return body as MailnesiaMessage;
  }

  async cleanup(): Promise<void> {
    await Promise.all([...this.trackedMailboxes].map(async mailbox => {
      const response = await this.request.delete(`${this.baseUrl}/mailbox/${encodeURIComponent(mailbox)}`);
      if (!response.ok() && response.status() !== 404) {
        throw new Error(`Mailnesia mailbox cleanup failed: HTTP ${response.status()}`);
      }
    }));
  }
}
