// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S11 Remove product from cart', { tag: '@smoke' }, async ({ productsPage, cartPage, page }) => {
    const first = productsPage.card(0);
    let name = '';

    // 1. Navigate to /products, record the first card name, add it to the cart and open the cart.
    await test.step("Navigate to /products, record the first card name, click its 'Add to cart', then click 'View Cart' in the modal", async () => {
      await productsPage.goto();
      await expect(first).toBeVisible();
      await expect(productsPage.cardName(first)).toHaveText(/\S/);
      name = ((await productsPage.cardName(first).textContent()) ?? '').trim();
      await productsPage.addToCart(first);
      await expect(productsPage.addedModal).toBeVisible();
      await productsPage.viewCartLink.click();
      await expect(page).toHaveURL(/\/view_cart/);
      await expect(cartPage.row(name)).toHaveCount(1);
    });

    // 2. Click the remove button on that row.
    await test.step('Click the remove (x) button on that row (cartPage.removeRow)', async () => {
      await cartPage.removeRow(cartPage.row(name));
      await expect(cartPage.row(name)).toHaveCount(0);
      await expect(cartPage.emptyCartMessage).toBeVisible();
      await expect(cartPage.emptyCartMessage).toContainText('Cart is empty!');
      await expect(cartPage.emptyCartMessage.getByRole('link', { name: 'here' })).toHaveAttribute('href', /\/products$/);
      await expect(cartPage.table).toBeHidden();
    });
  });
});
