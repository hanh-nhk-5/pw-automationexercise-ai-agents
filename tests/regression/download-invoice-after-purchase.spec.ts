// spec: specs/regression-checkout-test-plan.md
// seed: tests/seed.spec.ts

import * as fs from 'fs';
import { test, expect, parsePrice } from '../../fixtures';
import { createPaymentCard } from '../../test-data/payment.factory';

test.describe('Regression Suite', () => {
  test(
    'S20 Download invoice after purchase',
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
      let total = 0;
      let invoicePath = '';

      // 1. Log in, add the first product, check out and pay.
      await test.step('Log in, add the first product (record name and price), View Cart, Proceed To Checkout, record totalAmount, Place Order, pay with the fake card', async () => {
        await loginPage.goto();
        await loginPage.login(registeredUser.email, registeredUser.password);
        await expect(page).toHaveURL(homeUrl);
        await expect(header.loggedInAsUser(registeredUser.name)).toBeVisible();

        await productsPage.goto();
        const card = productsPage.card(0);
        const name = (await productsPage.cardName(card).innerText()).trim();
        await productsPage.addToCart(card);
        await expect(productsPage.addedModal).toBeVisible();
        await expect(productsPage.addedModal).toContainText('Added!');
        await productsPage.viewCartLink.click();
        await expect(page).toHaveURL(/\/view_cart/);
        await expect(cartPage.row(name)).toHaveCount(1);

        await cartPage.proceedToCheckout();
        await expect(page).toHaveURL(/\/checkout/);
        await expect(checkoutPage.totalAmount).toBeVisible();
        total = parsePrice(await checkoutPage.totalAmount.innerText());

        await checkoutPage.enterComment(`Regression order comment ${Date.now()}`);
        await checkoutPage.placeOrder();
        await expect(page).toHaveURL(/\/payment(?!_)/);
        await paymentPage.fillCard(createPaymentCard({ nameOnCard: registeredUser.name }));
        await paymentPage.pay();

        await expect(page).toHaveURL(/\/payment_done\/\d+/);
        await expect(orderPlacedPage.heading).toHaveText(/order placed!/i);
        await expect(orderPlacedPage.downloadInvoiceLink).toBeVisible();
        await expect(orderPlacedPage.downloadInvoiceLink).toHaveAttribute('href', /\/download_invoice\/\d+/);
      });

      // 2. Click 'Download Invoice' and capture the download.
      await test.step("Click 'Download Invoice' and capture the download, saving it to the test output directory", async () => {
        const download = await orderPlacedPage.downloadInvoice();
        expect(download.suggestedFilename()).toBe('invoice.txt');
        expect(download.url()).toMatch(/\/download_invoice\/\d+/);
        invoicePath = test.info().outputPath('invoice.txt');
        await download.saveAs(invoicePath);
        await expect(page).toHaveURL(/\/payment_done\/\d+/);
      });

      // 3. Read the saved file and verify its content.
      await test.step('Read the saved file and verify its content', async () => {
        const content = fs.readFileSync(invoicePath, 'utf8').trim();
        expect(content.length).toBeGreaterThan(0);
        expect(content).toBe(
          `Hi ${registeredUser.firstName} ${registeredUser.lastName}, Your total purchase amount is ${total}. Thank you`,
        );
      });
    },
  );
});
