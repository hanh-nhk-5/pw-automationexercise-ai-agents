// spec: specs/regression-checkout-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect, parsePrice } from '../../fixtures';
import { createPaymentCard } from '../../test-data/payment.factory';

test.describe('Regression Suite', () => {
  test(
    'S18 Place order after logging in',
    { tag: '@regression' },
    async ({
      registeredUser,
      loginPage,
      header,
      productsPage,
      cartPage,
      checkoutPage,
      paymentPage,
      orderPlacedPage,
      page,
    }) => {
      test.slow();
      const homeUrl = /^https:\/\/automationexercise\.com\/?(#.*)?$/;
      let name = '';
      let price = '';

      // 1. Navigate to /login and log in with registeredUser credentials.
      await test.step('Navigate to /login and log in with registeredUser credentials', async () => {
        await loginPage.goto();
        await loginPage.login(registeredUser.email, registeredUser.password);
        await expect(page).toHaveURL(homeUrl);
        await expect(header.loggedInAsUser(registeredUser.name)).toBeVisible();
      });

      // 2. Navigate to /products, add the first product and click 'View Cart'.
      await test.step("Navigate to /products, add the first product (card(0)) and click 'View Cart'", async () => {
        await productsPage.goto();
        const card = productsPage.card(0);
        name = (await productsPage.cardName(card).innerText()).trim();
        price = (await productsPage.cardPrice(card).innerText()).trim();
        await productsPage.addToCart(card);
        await expect(productsPage.addedModal).toBeVisible();
        await expect(productsPage.addedModal).toContainText('Added!');
        await productsPage.viewCartLink.click();
        await expect(page).toHaveURL(/\/view_cart/);
        const row = cartPage.row(name);
        await expect(row).toHaveCount(1);
        await expect(cartPage.rowQuantity(row)).toHaveText('1');
      });

      // 3. Click 'Proceed To Checkout'.
      await test.step("Click 'Proceed To Checkout'", async () => {
        await cartPage.proceedToCheckout();
        await expect(page).toHaveURL(/\/checkout/);
        const row = checkoutPage.row(name);
        await expect(row).toBeVisible();
        await expect(checkoutPage.rowPrice(row)).toHaveText(price);
        expect(parsePrice(await checkoutPage.totalAmount.innerText())).toBe(parsePrice(price));
      });

      // 4. Enter a comment and click 'Place Order'; fill the fake card and click 'Pay and Confirm Order'.
      await test.step("Enter a comment and click 'Place Order'; fill the fake card and click 'Pay and Confirm Order'", async () => {
        await checkoutPage.enterComment(`Regression order comment ${Date.now()}`);
        await checkoutPage.placeOrder();
        await expect(page).toHaveURL(/\/payment(?!_)/);
        await paymentPage.fillCard(createPaymentCard({ nameOnCard: registeredUser.name }));
        await paymentPage.pay();
        await expect(page).toHaveURL(/\/payment_done\/\d+/);
        await expect(orderPlacedPage.heading).toHaveText(/order placed!/i);
        await expect(orderPlacedPage.congratulations).toBeVisible();
      });

      // 5. Click 'Continue' on the confirmation page.
      await test.step("Click 'Continue' on the confirmation page", async () => {
        await orderPlacedPage.continue();
        await expect(page).toHaveURL(homeUrl);
        await expect(header.loggedInAsUser(registeredUser.name)).toBeVisible();
      });
    },
  );
});
