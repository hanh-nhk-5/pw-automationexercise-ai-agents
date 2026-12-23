// spec: specs/regression-checkout-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect, parsePrice } from '../../fixtures';

test.describe('Regression Suite', () => {
  test(
    'S13 Product quantity 4 is reflected in the cart',
    { tag: '@regression' },
    async ({ productDetailPage, cartPage, page }) => {
      let name = '';
      let price = '';

      // 1. Navigate to /product_details/1 and record name and unit price.
      await test.step('Navigate to /product_details/1 via productDetailPage.goto(1). Record name and unit price from productDetailPage.name and .price', async () => {
        await productDetailPage.goto(1);
        await expect(page).toHaveURL(/\/product_details\/\d+/);
        await expect(productDetailPage.name).not.toBeEmpty();
        await expect(productDetailPage.price).not.toBeEmpty();
        await expect(productDetailPage.quantityInput).toHaveValue('1');
        name = (await productDetailPage.name.innerText()).trim();
        price = (await productDetailPage.price.innerText()).trim();
      });

      // 2. Set quantity to 4 and click 'Add to cart'.
      await test.step("Set quantity to 4 (productDetailPage.setQuantity(4)) and click 'Add to cart'", async () => {
        await productDetailPage.setQuantity(4);
        await expect(productDetailPage.quantityInput).toHaveValue('4');
        await productDetailPage.addToCart();
        await expect(productDetailPage.addedModal).toBeVisible();
        await expect(productDetailPage.addedModal).toContainText('Added!');
        await expect(productDetailPage.addedModal).toContainText('Your product has been added to cart.');
      });

      // 3. Click 'View Cart' in the modal.
      await test.step("Click 'View Cart' in the modal", async () => {
        await productDetailPage.viewCartLink.click();
        await expect(page).toHaveURL(/\/view_cart/);
        await expect(cartPage.table).toBeVisible();
        await expect(cartPage.rows).toHaveCount(1);
        await expect(cartPage.row(name)).toHaveCount(1);
      });

      // 4. Inspect the cart row with rowPrice, rowQuantity, rowTotal and parsePrice.
      await test.step('Inspect the cart row with cartPage.rowPrice, rowQuantity, rowTotal and parsePrice', async () => {
        const row = cartPage.row(name);
        await expect(cartPage.rowPrice(row)).toHaveText(price);
        await expect(cartPage.rowQuantity(row)).toHaveText('4');
        const total = parsePrice(await cartPage.rowTotal(row).innerText());
        expect(total).toBe(parsePrice(price) * 4);
      });
    },
  );
});
