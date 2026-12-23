import type { Download, Locator, Page } from '@playwright/test';

/** /payment_done/:total — order confirmation. */
export class OrderPlacedPage {
  /** DOM text "Order Placed!" (rendered uppercase by CSS). */
  readonly heading: Locator;
  readonly congratulations: Locator;
  readonly downloadInvoiceLink: Locator;
  readonly continueButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.locator('[data-qa="order-placed"]');
    this.congratulations = page.getByText('Congratulations! Your order has been confirmed!');
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  /** Clicks Download Invoice and returns the resulting download. */
  async downloadInvoice(): Promise<Download> {
    const [download] = await Promise.all([this.page.waitForEvent('download'), this.downloadInvoiceLink.click()]);
    return download;
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
