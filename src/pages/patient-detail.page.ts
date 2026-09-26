import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class PatientDetailPage extends BasePage {
  readonly labReportsButton: Locator;
  readonly viewProgressButton: Locator;
  readonly mealPlanButton: Locator;
  readonly addNoteButton: Locator;
  readonly noteInput: Locator;
  readonly noteSaveButton: Locator;
  readonly noteCancelButton: Locator;
  readonly editNoteButton: Locator;
  readonly deleteNoteButton: Locator;
  readonly mealPlanOverviewHeading: Locator;
  readonly labReportTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.labReportsButton = page.getByRole('button', { name: 'Lab Reports', exact: true });
    this.viewProgressButton = page.getByRole('button', { name: 'View Progress', exact: true });
    this.mealPlanButton = page.getByRole('button', { name: 'Meal Plan', exact: true }).last();
    this.addNoteButton = page.getByRole('button', { name: '+ Add Note', exact: true }).first();
    this.noteInput = page.getByPlaceholder('Internal notes for care planning. Not visible to the user.', { exact: true });
    this.noteSaveButton = page.getByRole('button', { name: 'Save', exact: true });
    this.noteCancelButton = page.getByRole('button', { name: 'Cancel', exact: true });
    this.editNoteButton = page.getByRole('button', { name: 'Edit note', exact: true });
    this.deleteNoteButton = page.getByRole('button', { name: 'Delete Note', exact: true });
    this.mealPlanOverviewHeading = page.getByRole('heading', { name: 'Meal Plan Overview', exact: true });
    this.labReportTitle = page.getByText('Lab report for patient', { exact: true });
  }

  heading(name: string): Locator {
    return this.page.getByRole('heading', { name: name.toUpperCase(), exact: true }).first();
  }

  valueFor(label: string): Locator {
    return this.page.getByText(label, { exact: true }).last().locator('..');
  }

  labReportPatientHeading(name: string): Locator {
    return this.labReportTitle.locator('..').getByRole('heading', { name: name.toUpperCase(), exact: true });
  }

  async close(uid?: string): Promise<void> {
    const identifier = uid
      ? this.page.getByText(uid.startsWith('#') ? uid : `#${uid}`, { exact: true }).first()
      : this.page.getByText(/^#K\d+$/).first();
    await identifier.locator('..').getByRole('button').last().click();
  }

  async openEdit(): Promise<void> {
    await this.page.getByRole('button', { name: 'Edit', exact: true }).click();
    await this.page.getByRole('heading', { name: 'Edit Patient', exact: true }).waitFor({ state: 'visible' });
  }

  async startAddNote(): Promise<void> {
    await this.addNoteButton.click();
    await this.page.getByRole('heading', { name: 'Add Note', exact: true }).waitFor({ state: 'visible' });
  }

  noteActions(noteText: string): Locator {
    return this.page.getByText(noteText, { exact: true }).locator('..').getByRole('button', { name: 'Note actions', exact: true });
  }
}
