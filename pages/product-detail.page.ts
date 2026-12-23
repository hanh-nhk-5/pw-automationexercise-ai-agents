import type { Locator, Page } from '@playwright/test';
import { CartModalComponent } from './components/cart-modal.component';

/** /product_details/:id */
export class ProductDetailPage {
  readonly info: Locator;
  readonly name: Locator;
  readonly category: Locator;
  readonly price: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;

  // "Added!" modal shown after Add to cart
  readonly addedModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(private readonly page: Page) {
    this.info = page.locator('.product-information');
    this.name = this.info.getByRole('heading', { level: 2 });
    this.category = this.info.locator('p', { hasText: 'Category:' });
    this.price = this.info.locator('span > span', { hasText: 'Rs.' });
    this.availability = this.info.locator('p', { hasText: 'Availability:' });
    this.condition = this.info.locator('p', { hasText: 'Condition:' });
    this.brand = this.info.locator('p', { hasText: 'Brand:' });
    this.quantityInput = this.info.locator('#quantity');
    this.addToCartButton = this.info.getByRole('button', { name: 'Add to cart' });

    const cartModal = new CartModalComponent(page);
    this.addedModal = cartModal.root;
    this.continueShoppingButton = cartModal.continueShoppingButton;
    this.viewCartLink = cartModal.viewCartLink;
  }

  async goto(productId: number): Promise<void> {
    await this.page.goto(`/product_details/${productId}`);
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }
}
