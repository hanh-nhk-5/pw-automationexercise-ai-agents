// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S07 All Products page lists products', { tag: '@smoke' }, async ({ productsPage, page }) => {
    // 1. Navigate to /products with productsPage.goto().
    await test.step('Navigate to /products with productsPage.goto()', async () => {
      await productsPage.goto();
      await expect(page).toHaveURL(/\/products/);
      await expect(page).toHaveTitle(/All Products/);
      await expect(productsPage.allProductsHeading).toBeVisible();
    });

    // 2. Inspect the product cards.
    await test.step('Inspect the product cards (productsPage.productCards)', async () => {
      const first = productsPage.card(0);
      await expect(first).toBeVisible();
      expect(await productsPage.productCards.count()).toBeGreaterThanOrEqual(1);
      await expect(productsPage.cardName(first)).toHaveText(/\S/);
      await expect(productsPage.cardPrice(first)).toHaveText(/^Rs\. \d+/);
      await expect(productsPage.searchInput).toBeVisible();
      await expect(productsPage.searchButton).toBeVisible();
    });
  });
});
