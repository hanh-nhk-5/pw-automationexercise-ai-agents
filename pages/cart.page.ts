import type { Locator, Page } from '@playwright/test';

/** /view_cart */
export class CartPage {
  readonly table: Locator;
  readonly rows: Locator;
  readonly emptyCartMessage: Locator;
  /** JS-driven (no href), so located by class rather than link role. */
  readonly proceedToCheckoutButton: Locator;

  // Modal shown to guests who click Proceed To Checkout
  readonly checkoutModal: Locator;
  readonly checkoutModalMessage: Locator;
  readonly registerLoginLink: Locator;
  readonly continueOnCartButton: Locator;

  constructor(private readonly page: Page) {
    this.table = page.locator('#cart_info_table');
    this.rows = this.table.locator('tbody tr');
    this.emptyCartMessage = page.locator('#empty_cart');
    this.proceedToCheckoutButton = page.locator('.check_out', { hasText: 'Proceed To Checkout' });

    this.checkoutModal = page.locator('#checkoutModal');
    this.checkoutModalMessage = this.checkoutModal.getByText('Register / Login account to proceed on checkout.');
    this.registerLoginLink = this.checkoutModal.getByRole('link', { name: 'Register / Login' });
    this.continueOnCartButton = this.checkoutModal.getByRole('button', { name: 'Continue On Cart' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/view_cart');
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
  }

  /** Cart row for a product, matched by its visible name. */
  row(productName: string): Locator {
    return this.rows.filter({
      has: this.page.locator('.cart_description').getByRole('link', { name: productName, exact: true }),
    });
  }

  rowPrice(row: Locator): Locator {
    return row.locator('.cart_price');
  }

  rowQuantity(row: Locator): Locator {
    return row.locator('.cart_quantity');
  }

  rowTotal(row: Locator): Locator {
    return row.locator('.cart_total');
  }

  async removeRow(row: Locator): Promise<void> {
    await row.locator('.cart_quantity_delete').click();
  }
}

/** Parses site price text such as "Rs. 1,500" into a number (1500). */
export function parsePrice(text: string): number {
  const match = text.replace(/,/g, '').match(/\d+(?:\.\d+)?/);
  if (!match) {
    throw new Error(`Cannot parse price from "${text}"`);
  }
  return Number(match[0]);
}
