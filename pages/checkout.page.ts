import type { Locator, Page } from '@playwright/test';

/**
 * /checkout — "Address Details" and "Review Your Order".
 *
 * Address blocks (#address_delivery, #address_invoice) are unlabeled <li> lists in this order:
 * 0 heading, 1 "<Title>. <First> <Last>", 2 company, 3 address1, 4 address2,
 * 5 "<City> <State> <Zip>", 6 country, 7 phone.
 * Company/address1/address2 share one class, so they are addressed by position.
 */
export class CheckoutPage {
  readonly addressDetailsHeading: Locator;
  readonly reviewOrderHeading: Locator;
  readonly deliveryAddress: Locator;
  readonly billingAddress: Locator;
  readonly reviewRows: Locator;
  readonly totalAmount: Locator;
  readonly commentInput: Locator;
  readonly placeOrderLink: Locator;

  constructor(private readonly page: Page) {
    this.addressDetailsHeading = page.getByRole('heading', { name: 'Address Details' });
    this.reviewOrderHeading = page.getByRole('heading', { name: 'Review Your Order' });
    this.deliveryAddress = page.locator('#address_delivery');
    this.billingAddress = page.locator('#address_invoice');
    this.reviewRows = page.locator('#cart_info tbody tr[id^="product-"]');
    this.totalAmount = page
      .locator('#cart_info tbody tr', { has: page.locator('h4 b', { hasText: 'Total Amount' }) })
      .locator('.cart_total_price');
    this.commentInput = page.locator('#ordermsg textarea[name="message"]');
    this.placeOrderLink = page.getByRole('link', { name: 'Place Order' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout');
  }

  // --- Address block parts (pass deliveryAddress or billingAddress) ---

  addressTitle(block: Locator): Locator {
    return block.locator('li.address_title');
  }

  addressName(block: Locator): Locator {
    return block.locator('li.address_firstname');
  }

  addressCompany(block: Locator): Locator {
    return block.locator('li').nth(2);
  }

  addressLine1(block: Locator): Locator {
    return block.locator('li').nth(3);
  }

  addressLine2(block: Locator): Locator {
    return block.locator('li').nth(4);
  }

  addressCityStateZip(block: Locator): Locator {
    return block.locator('li.address_city');
  }

  addressCountry(block: Locator): Locator {
    return block.locator('li.address_country_name');
  }

  addressPhone(block: Locator): Locator {
    return block.locator('li.address_phone');
  }

  // --- Order review ---

  row(productName: string): Locator {
    return this.reviewRows.filter({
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

  async enterComment(comment: string): Promise<void> {
    await this.commentInput.fill(comment);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderLink.click();
  }
}
