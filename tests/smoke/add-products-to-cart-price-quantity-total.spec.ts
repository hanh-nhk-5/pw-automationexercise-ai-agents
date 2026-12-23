// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect, parsePrice } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S10 Add products to cart with correct price, quantity and total', { tag: '@smoke' }, async ({ productsPage, cartPage, page }) => {
    const first = productsPage.card(0);
    const second = productsPage.card(1);
    const items: { name: string; price: string }[] = [];

    // 1. Navigate to /products. Record name and price of the first two cards.
    await test.step('Navigate to /products. Record name and price of the first two cards', async () => {
      await productsPage.goto();
      await expect(first).toBeVisible();
      await expect(second).toBeVisible();
      for (const card of [first, second]) {
        await expect(productsPage.cardName(card)).toHaveText(/\S/);
        await expect(productsPage.cardPrice(card)).toHaveText(/\S/);
        items.push({
          name: ((await productsPage.cardName(card).textContent()) ?? '').trim(),
          price: ((await productsPage.cardPrice(card).textContent()) ?? '').trim(),
        });
      }
    });

    // 2. Click the static 'Add to cart' of the first card.
    await test.step("Click the static 'Add to cart' of the first card (productsPage.addToCart)", async () => {
      await productsPage.addToCart(first);
      await expect(productsPage.addedModal).toBeVisible();
      await expect(productsPage.addedModal).toContainText('Added!');
      await expect(productsPage.addedModal).toContainText('Your product has been added to cart.');
      await expect(productsPage.continueShoppingButton).toBeVisible();
      await expect(productsPage.viewCartLink).toBeVisible();
    });

    // 3. Click 'Continue Shopping', then click 'Add to cart' on the second card.
    await test.step("Click 'Continue Shopping', then click 'Add to cart' on the second card", async () => {
      await productsPage.continueShoppingButton.click();
      await expect(productsPage.addedModal).toBeHidden();
      await productsPage.addToCart(second);
      await expect(productsPage.addedModal).toBeVisible();
    });

    // 4. Click 'View Cart' in the modal.
    await test.step("Click 'View Cart' in the modal", async () => {
      await productsPage.viewCartLink.click();
      await expect(page).toHaveURL(/\/view_cart/);
      await expect(cartPage.table).toBeVisible();
      await expect(cartPage.rows).toHaveCount(2);
    });

    // 5. Check each cart row.
    await test.step('Check each cart row using cartPage.row, rowPrice, rowQuantity, rowTotal and parsePrice()', async () => {
      for (const item of items) {
        const row = cartPage.row(item.name);
        await expect(row).toHaveCount(1);
        await expect(cartPage.rowPrice(row)).toHaveText(item.price);
        await expect(cartPage.rowQuantity(row)).toHaveText('1');
        await expect
          .poll(async () => parsePrice((await cartPage.rowTotal(row).textContent()) ?? ''))
          .toBe(parsePrice(item.price) * 1);
      }
    });
  });
});
