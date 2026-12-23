// spec: specs/regression-checkout-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Regression Suite', () => {
  test(
    'S15 Searched products remain in cart after login',
    { tag: '@regression' },
    async ({ registeredUser, productsPage, cartPage, loginPage, header, page }) => {
      test.slow();
      const homeUrl = /^https:\/\/automationexercise\.com\/?(#.*)?$/;
      const names: string[] = [];

      const expectCartHasAllProducts = async () => {
        await expect(cartPage.rows).toHaveCount(names.length);
        for (const name of names) {
          const row = cartPage.row(name);
          await expect(row).toHaveCount(1);
          await expect(cartPage.rowQuantity(row)).toHaveText('1');
        }
      };

      // 1. Navigate to /products and run productsPage.search('saree').
      await test.step("Navigate to /products and run productsPage.search('saree')", async () => {
        await productsPage.goto();
        await productsPage.search('saree');
        await expect(page).toHaveURL(/\/products\?search=saree/);
        await expect(productsPage.searchedProductsHeading).toBeVisible();
        await expect(productsPage.productCards.first()).toBeVisible();
        const count = await productsPage.productCards.count();
        expect(count).toBeGreaterThanOrEqual(2);
        expect(count).toBeLessThanOrEqual(10);
      });

      // 2. Record every result name and add each card to the cart.
      await test.step('Record every result name via productsPage.cardName(card) and add each card to the cart, closing the modal with Continue Shopping', async () => {
        const count = await productsPage.productCards.count();
        for (let i = 0; i < count; i++) {
          const card = productsPage.card(i);
          names.push((await productsPage.cardName(card).innerText()).trim());
          await productsPage.addToCart(card);
          await expect(productsPage.addedModal).toBeVisible();
          await expect(productsPage.addedModal).toContainText('Added!');
          await productsPage.continueShoppingButton.click();
          await expect(productsPage.addedModal).toBeHidden();
        }
        expect(names).toHaveLength(count);
      });

      // 3. Open /view_cart.
      await test.step('Open /view_cart (cartPage.goto())', async () => {
        await cartPage.goto();
        await expectCartHasAllProducts();
      });

      // 4. Navigate to /login and log in with registeredUser.
      await test.step('Navigate to /login (loginPage.goto()) and log in with registeredUser.email / password', async () => {
        await loginPage.goto();
        await loginPage.login(registeredUser.email, registeredUser.password);
        await expect(page).toHaveURL(homeUrl);
        await expect(header.loggedInAsUser(registeredUser.name)).toBeVisible();
      });

      // 5. Open /view_cart again.
      await test.step('Open /view_cart again', async () => {
        await cartPage.goto();
        await expectCartHasAllProducts();
      });
    },
  );
});
