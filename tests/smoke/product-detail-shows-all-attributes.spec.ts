// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S08 Product detail shows all attributes', { tag: '@smoke' }, async ({ productsPage, productDetailPage, page }) => {
    let listName = '';
    let listPrice = '';
    const first = productsPage.card(0);

    // 1. Navigate to /products and record the name and price of the first product card.
    await test.step('Navigate to /products and record the name and price of the first product card', async () => {
      await productsPage.goto();
      await expect(first).toBeVisible();
      await expect(productsPage.cardName(first)).toHaveText(/\S/);
      await expect(productsPage.cardPrice(first)).toHaveText(/\S/);
      listName = ((await productsPage.cardName(first).textContent()) ?? '').trim();
      listPrice = ((await productsPage.cardPrice(first).textContent()) ?? '').trim();
    });

    // 2. Click 'View Product' on the first card.
    await test.step("Click 'View Product' on the first card (productsPage.viewProduct)", async () => {
      await productsPage.viewProduct(first);
      await expect(page).toHaveURL(/\/product_details\/\d+/);
      await expect(page).toHaveTitle(/Product Details/);
    });

    // 3. Read the product information block.
    await test.step('Read the product information block (productDetailPage.info)', async () => {
      await expect(productDetailPage.info).toBeVisible();
      await expect(productDetailPage.name).toHaveText(listName);
      await expect(productDetailPage.price).toHaveText(listPrice);
      await expect(productDetailPage.category).toHaveText(/Category:\s*\S+/);
      await expect(productDetailPage.availability).toHaveText(/Availability:\s*\S+/);
      await expect(productDetailPage.condition).toHaveText(/Condition:\s*\S+/);
      await expect(productDetailPage.brand).toHaveText(/Brand:\s*\S+/);
    });
  });
});
