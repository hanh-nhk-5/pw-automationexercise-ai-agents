import type { Locator, Page } from '@playwright/test';

/** "Added!" modal (#cartModal) shown after Add to cart on the products and product detail pages. */
export class CartModalComponent {
  readonly root: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    this.root = page.locator('#cartModal');
    this.continueShoppingButton = this.root.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartLink = this.root.getByRole('link', { name: 'View Cart' });
  }
}
