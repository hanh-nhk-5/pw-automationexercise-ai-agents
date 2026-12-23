import type { Locator, Page } from '@playwright/test';
import { CartModalComponent } from './components/cart-modal.component';

/** /products — "All Products" list and product search. */
export class ProductsPage {
  readonly allProductsHeading: Locator;
  readonly searchedProductsHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;

  // "Added!" modal shown after Add to cart
  readonly addedModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(private readonly page: Page) {
    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.productCards = page.locator('.features_items .product-image-wrapper');

    const cartModal = new CartModalComponent(page);
    this.addedModal = cartModal.root;
    this.continueShoppingButton = cartModal.continueShoppingButton;
    this.viewCartLink = cartModal.viewCartLink;
  }

  async goto(): Promise<void> {
    await this.page.goto('/products');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  /** Product cards whose name matches the given text or pattern. */
  cardsByName(name: string | RegExp): Locator {
    return this.productCards.filter({ has: this.page.locator('.productinfo p', { hasText: name }) });
  }

  card(index: number): Locator {
    return this.productCards.nth(index);
  }

  cardName(card: Locator): Locator {
    return card.locator('.productinfo p');
  }

  cardPrice(card: Locator): Locator {
    return card.locator('.productinfo h2');
  }

  async viewProduct(card: Locator): Promise<void> {
    await card.getByRole('link', { name: 'View Product' }).click();
  }

  /** Clicks the static (non-hover-overlay) "Add to cart" button of a card. */
  async addToCart(card: Locator): Promise<void> {
    await card.locator('.productinfo').getByText('Add to cart').click();
  }
}
