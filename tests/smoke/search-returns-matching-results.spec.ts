// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S09 Search returns matching results', { tag: '@smoke' }, async ({ productsPage, page }) => {
    const term = 'dress';
    let allCount = 0;

    // 1. Navigate to /products and count the product cards.
    await test.step('Navigate to /products and count the product cards (all-products count)', async () => {
      await productsPage.goto();
      await expect(productsPage.allProductsHeading).toBeVisible();
      await expect(productsPage.card(0)).toBeVisible();
      allCount = await productsPage.productCards.count();
      expect(allCount).toBeGreaterThanOrEqual(1);
    });

    // 2. Enter the term 'dress' in the search input and click the search button.
    await test.step("Enter the term 'dress' in the search input and click the search button via productsPage.search('dress')", async () => {
      await productsPage.search(term);
      await expect(page).toHaveURL(/\/products\?search=dress/);
      await expect(productsPage.searchedProductsHeading).toBeVisible();
      await expect(productsPage.card(0)).toBeVisible();

      const resultCount = await productsPage.productCards.count();
      expect(resultCount).toBeGreaterThanOrEqual(1);
      expect(resultCount).toBeLessThan(allCount);

      // At least one result name contains the term (the site also matches on category,
      // so NOT every name is expected to contain it).
      await expect(
        productsPage.cardsByName(new RegExp(term, 'i')).first(),
      ).toBeVisible();
      await expect(
        productsPage.cardsByName('Stylish Dress').first(),
      ).toBeVisible();
    });
  });
});
