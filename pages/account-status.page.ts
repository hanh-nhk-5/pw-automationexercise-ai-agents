import type { Locator, Page } from '@playwright/test';

/** /account_created and /delete_account confirmation pages. */
export class AccountStatusPage {
  readonly accountCreated: Locator;
  readonly accountDeleted: Locator;
  readonly accountDeletedMessage: Locator;
  readonly continueButton: Locator;

  constructor(private readonly page: Page) {
    this.accountCreated = page.locator('[data-qa="account-created"]');
    this.accountDeleted = page.locator('[data-qa="account-deleted"]');
    this.accountDeletedMessage = page.getByText('Your account has been permanently deleted!');
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
