// spec: specs/regression-checkout-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect, deleteThrowawayAccount, parsePrice } from '../../fixtures';
import { createPaymentCard } from '../../test-data/payment.factory';

test.describe('Regression Suite', () => {
  test(
    'S17 Place order registering before checkout',
    { tag: '@regression' },
    async ({
      newUser,
      loginPage,
      signupPage,
      accountStatusPage,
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
      let created = false;
      let deleted = false;

      try {
        // 1. Navigate to /login and register newUser.
        await test.step('Navigate to /login and register newUser (startSignup, fillAccountInformation, createAccount)', async () => {
          await loginPage.goto();
          await loginPage.startSignup(newUser.name, newUser.email);
          await expect(signupPage.accountInfoHeading).toBeVisible();
          await signupPage.fillAccountInformation(newUser);
          created = true;
          await signupPage.createAccount();
          await expect(page).toHaveURL(/\/account_created/);
          await expect(accountStatusPage.accountCreated).toHaveText(/account created!/i);
        });

        // 2. Click 'Continue'.
        await test.step("Click 'Continue'", async () => {
          await accountStatusPage.continue();
          await expect(page).toHaveURL(homeUrl);
          await expect(header.loggedInAsUser(newUser.name)).toBeVisible();
        });

        // 3. Navigate to /products, add the first product, click 'View Cart'.
        await test.step("Navigate to /products, add the first product (record name and price, card(0)), click 'View Cart' in the modal", async () => {
          await productsPage.goto();
          const card = productsPage.card(0);
          name = (await productsPage.cardName(card).innerText()).trim();
          price = (await productsPage.cardPrice(card).innerText()).trim();
          await productsPage.addToCart(card);
          await expect(productsPage.addedModal).toBeVisible();
          await expect(productsPage.addedModal).toContainText('Added!');
          await productsPage.viewCartLink.click();
          await expect(page).toHaveURL(/\/view_cart/);
          await expect(cartPage.rows).toHaveCount(1);
          const row = cartPage.row(name);
          await expect(row).toHaveCount(1);
          await expect(cartPage.rowPrice(row)).toHaveText(price);
          await expect(cartPage.rowQuantity(row)).toHaveText('1');
        });

        // 4. Click 'Proceed To Checkout' (logged in, so no modal).
        await test.step("Click 'Proceed To Checkout' (logged in, so no modal)", async () => {
          await cartPage.proceedToCheckout();
          await expect(page).toHaveURL(/\/checkout/);
          await expect(cartPage.checkoutModal).toBeHidden();
          await expect(checkoutPage.deliveryAddress).toBeVisible();
          await expect(checkoutPage.billingAddress).toBeVisible();
          await expect(checkoutPage.row(name)).toBeVisible();
          expect(parsePrice(await checkoutPage.totalAmount.innerText())).toBe(parsePrice(price));
        });

        // 5. Enter a comment and click 'Place Order'.
        await test.step("Enter a comment and click 'Place Order'", async () => {
          await checkoutPage.enterComment(`Regression order comment ${Date.now()}`);
          await checkoutPage.placeOrder();
          await expect(page).toHaveURL(/\/payment(?!_)/);
        });

        // 6. Fill the fake card and click 'Pay and Confirm Order'.
        await test.step("Fill the fake card and click 'Pay and Confirm Order'", async () => {
          await paymentPage.fillCard(createPaymentCard({ nameOnCard: newUser.name }));
          await paymentPage.pay();
          await expect(page).toHaveURL(/\/payment_done\/\d+/);
          await expect(orderPlacedPage.heading).toHaveText(/order placed!/i);
          await expect(orderPlacedPage.congratulations).toBeVisible();
        });

        // 7. Click 'Delete Account' in the header, then 'Continue'.
        await test.step("Click 'Delete Account' in the header, then 'Continue'", async () => {
          await header.deleteAccount();
          await expect(page).toHaveURL(/\/delete_account/);
          await expect(accountStatusPage.accountDeleted).toHaveText(/account deleted!/i);
          deleted = true;
          await accountStatusPage.continue();
          await expect(page).toHaveURL(homeUrl);
          await expect(header.signupLoginLink).toBeVisible();
        });
      } finally {
        if (created && !deleted) {
          await deleteThrowawayAccount({ page, loginPage, header, accountStatusPage }, newUser);
        }
      }
    },
  );
});
