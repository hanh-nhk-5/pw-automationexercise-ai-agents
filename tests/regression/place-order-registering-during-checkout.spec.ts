// spec: specs/regression-checkout-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect, deleteThrowawayAccount, parsePrice } from '../../fixtures';
import { createPaymentCard } from '../../test-data/payment.factory';

test.describe('Regression Suite', () => {
  test(
    'S16 Place order registering during checkout',
    { tag: '@regression' },
    async ({
      newUser,
      productsPage,
      cartPage,
      checkoutPage,
      paymentPage,
      orderPlacedPage,
      loginPage,
      signupPage,
      accountStatusPage,
      header,
      page,
    }) => {
      test.slow();
      const homeUrl = /^https:\/\/automationexercise\.com\/?(#.*)?$/;
      const products: { name: string; price: string }[] = [];
      let created = false;
      let deleted = false;

      try {
        // 1. Navigate to /products, add the first two products, click 'View Cart'.
        await test.step("Navigate to /products, add the first two products (record names and prices; use Continue Shopping between adds), click 'View Cart' in the modal", async () => {
          await productsPage.goto();
          for (let i = 0; i < 2; i++) {
            const card = productsPage.card(i);
            products.push({
              name: (await productsPage.cardName(card).innerText()).trim(),
              price: (await productsPage.cardPrice(card).innerText()).trim(),
            });
            await productsPage.addToCart(card);
            await expect(productsPage.addedModal).toBeVisible();
            await expect(productsPage.addedModal).toContainText('Added!');
            if (i === 0) {
              await productsPage.continueShoppingButton.click();
              await expect(productsPage.addedModal).toBeHidden();
            }
          }
          await productsPage.viewCartLink.click();
          await expect(page).toHaveURL(/\/view_cart/);
          await expect(cartPage.rows).toHaveCount(2);
          for (const { name, price } of products) {
            const row = cartPage.row(name);
            await expect(row).toHaveCount(1);
            await expect(cartPage.rowPrice(row)).toHaveText(price);
          }
        });

        // 2. Click 'Proceed To Checkout' as a guest.
        await test.step("Click 'Proceed To Checkout' as a guest (cartPage.proceedToCheckout())", async () => {
          await cartPage.proceedToCheckout();
          await expect(page).toHaveURL(/\/view_cart/);
          await expect(cartPage.checkoutModal).toBeVisible();
          await expect(cartPage.checkoutModalMessage).toBeVisible();
          await expect(cartPage.registerLoginLink).toHaveAttribute('href', '/login');
          await expect(cartPage.continueOnCartButton).toBeVisible();
        });

        // 3. Click 'Register / Login' in the modal.
        await test.step("Click 'Register / Login' in the modal (cartPage.registerLoginLink)", async () => {
          await cartPage.registerLoginLink.click();
          await expect(page).toHaveURL(/\/login/);
          await expect(loginPage.signupHeading).toBeVisible();
        });

        // 4. Register newUser.
        await test.step('Register newUser: loginPage.startSignup, signupPage.fillAccountInformation, createAccount', async () => {
          await loginPage.startSignup(newUser.name, newUser.email);
          await expect(signupPage.accountInfoHeading).toBeVisible();
          await signupPage.fillAccountInformation(newUser);
          created = true;
          await signupPage.createAccount();
          await expect(page).toHaveURL(/\/account_created/);
          await expect(accountStatusPage.accountCreated).toHaveText(/account created!/i);
        });

        // 5. Click 'Continue'.
        await test.step("Click 'Continue' (accountStatusPage.continue())", async () => {
          await accountStatusPage.continue();
          await expect(header.loggedInAsUser(newUser.name)).toBeVisible();
          await expect(page).toHaveURL(homeUrl);
        });

        // 6. Open /view_cart and verify the cart survived registration.
        await test.step('Open /view_cart (cartPage.goto()) and verify the cart survived registration', async () => {
          await cartPage.goto();
          await expect(cartPage.rows).toHaveCount(2);
          for (const { name, price } of products) {
            const row = cartPage.row(name);
            await expect(row).toHaveCount(1);
            await expect(cartPage.rowPrice(row)).toHaveText(price);
            await expect(cartPage.rowQuantity(row)).toHaveText('1');
          }
        });

        // 7. Click 'Proceed To Checkout'.
        await test.step("Click 'Proceed To Checkout' (cartPage.proceedToCheckout())", async () => {
          await cartPage.proceedToCheckout();
          await expect(page).toHaveURL(/\/checkout/);
          await expect(cartPage.checkoutModal).toBeHidden();
          await expect(checkoutPage.addressDetailsHeading).toBeVisible();
          await expect(checkoutPage.reviewOrderHeading).toBeVisible();
          await expect(checkoutPage.deliveryAddress).toBeVisible();
          await expect(checkoutPage.billingAddress).toBeVisible();
        });

        // 8. Review the order on /checkout.
        await test.step('Review the order on /checkout: for each recorded product check checkoutPage.row(name) and read checkoutPage.totalAmount', async () => {
          let sum = 0;
          for (const { name, price } of products) {
            const row = checkoutPage.row(name);
            await expect(row).toHaveCount(1);
            await expect(checkoutPage.rowPrice(row)).toHaveText(price);
            await expect(checkoutPage.rowQuantity(row)).toHaveText('1');
            const rowTotal = parsePrice(await checkoutPage.rowTotal(row).innerText());
            expect(rowTotal).toBe(parsePrice(price) * 1);
            sum += rowTotal;
          }
          await expect(checkoutPage.totalAmount).toBeVisible();
          expect(parsePrice(await checkoutPage.totalAmount.innerText())).toBe(sum);
        });

        // 9. Type a comment and click 'Place Order'.
        await test.step("Type a comment into checkoutPage.commentInput and click 'Place Order' (checkoutPage.placeOrder())", async () => {
          await checkoutPage.enterComment(`Regression order comment ${Date.now()}`);
          await checkoutPage.placeOrder();
          await expect(page).toHaveURL(/\/payment(?!_)/);
          await expect(paymentPage.heading).toBeVisible();
        });

        // 10. Fill the payment form and pay.
        await test.step("Fill the payment form via paymentPage.fillCard(card) and click 'Pay and Confirm Order' (paymentPage.pay())", async () => {
          await paymentPage.fillCard(createPaymentCard({ nameOnCard: newUser.name }));
          await paymentPage.pay();
          await expect(page).toHaveURL(/\/payment_done\/\d+/);
          await expect(orderPlacedPage.heading).toHaveText(/order placed!/i);
          await expect(orderPlacedPage.congratulations).toBeVisible();
          await expect(orderPlacedPage.downloadInvoiceLink).toBeVisible();
          await expect(orderPlacedPage.continueButton).toBeVisible();
        });

        // 11. Click 'Delete Account' in the header.
        await test.step("Click 'Delete Account' in the header (header.deleteAccount())", async () => {
          await header.deleteAccount();
          await expect(page).toHaveURL(/\/delete_account/);
          await expect(accountStatusPage.accountDeleted).toHaveText(/account deleted!/i);
          deleted = true;
          await expect(accountStatusPage.accountDeletedMessage).toBeVisible();
        });

        // 12. Click 'Continue'.
        await test.step("Click 'Continue' (accountStatusPage.continue())", async () => {
          await accountStatusPage.continue();
          await expect(page).toHaveURL(homeUrl);
          await expect(header.signupLoginLink).toBeVisible();
          await expect(header.loggedInAs).toHaveCount(0);
        });
      } finally {
        if (created && !deleted) {
          await deleteThrowawayAccount({ page, loginPage, header, accountStatusPage }, newUser);
        }
      }
    },
  );
});
