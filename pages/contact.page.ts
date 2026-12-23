import type { Dialog, Locator, Page } from '@playwright/test';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  filePath?: string;
}

/** /contact_us */
export class ContactPage {
  readonly getInTouchHeading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly fileInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;
  readonly homeButton: Locator;

  constructor(private readonly page: Page) {
    this.getInTouchHeading = page.getByRole('heading', { name: 'Get In Touch' });
    this.nameInput = page.locator('[data-qa="name"]');
    this.emailInput = page.locator('[data-qa="email"]');
    this.subjectInput = page.locator('[data-qa="subject"]');
    this.messageInput = page.locator('[data-qa="message"]');
    this.fileInput = page.locator('input[name="upload_file"]');
    this.submitButton = page.locator('[data-qa="submit-button"]');
    this.successMessage = page.locator('#contact-page .status.alert-success');
    this.homeButton = page.locator('#form-section').getByRole('link', { name: 'Home' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/contact_us');
  }

  async fill(details: ContactMessage): Promise<void> {
    await this.nameInput.fill(details.name);
    await this.emailInput.fill(details.email);
    await this.subjectInput.fill(details.subject);
    await this.messageInput.fill(details.message);
    if (details.filePath) {
      await this.fileInput.setInputFiles(details.filePath);
    }
  }

  /**
   * Submits the form and accepts the native confirm() dialog the site shows.
   * Returns the dialog's type and message so specs can assert on them.
   */
  async submitAndConfirm(): Promise<{ type: string; message: string }> {
    // The confirm() blocks the page, so the click only completes once the dialog is
    // handled: accept it inside the listener (registered before the click).
    let info: { type: string; message: string } | undefined;
    let acceptError: unknown;
    const onDialog = async (dialog: Dialog): Promise<void> => {
      info = { type: dialog.type(), message: dialog.message() };
      await dialog.accept().catch((error: unknown) => {
        acceptError = error;
      });
    };
    this.page.once('dialog', onDialog);
    try {
      await this.submitButton.click();
    } finally {
      this.page.off('dialog', onDialog);
    }
    if (acceptError) {
      throw acceptError;
    }
    if (!info) {
      throw new Error('Expected a confirm dialog after clicking Submit, but none appeared');
    }
    return info;
  }
}
