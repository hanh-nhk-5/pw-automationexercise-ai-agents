// spec: specs/regression-checkout-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect, type Locator } from '../../fixtures';

test.describe('Regression Suite', () => {
  test(
    'S19 Checkout addresses match registration details',
    { tag: '@regression' },
    async ({ registeredUser, loginPage, header, productsPage, cartPage, checkoutPage, page }) => {
      test.slow();
      const homeUrl = /^https:\/\/automationexercise\.com\/?(#.*)?$/;
      const u = registeredUser;

      const expectAddressBlock = async (block: Locator, title: string) => {
        await expect(checkoutPage.addressTitle(block)).toHaveText(title);
        await expect(checkoutPage.addressName(block)).toHaveText(`${u.title}. ${u.firstName} ${u.lastName}`);
        await expect(checkoutPage.addressCompany(block)).toHaveText(u.company);
        await expect(checkoutPage.addressLine1(block)).toHaveText(u.address);
        await expect(checkoutPage.addressLine2(block)).toHaveText(u.address2);
        const cityStateZip = checkoutPage.addressCityStateZip(block);
        await expect(cityStateZip).toContainText(u.city);
        await expect(cityStateZip).toContainText(u.state);
        await expect(cityStateZip).toContainText(u.zipcode);
        await expect(checkoutPage.addressCountry(block)).toHaveText(u.country);
        await expect(checkoutPage.addressPhone(block)).toHaveText(u.mobileNumber);
      };

      // 1. Log in via /login with the fixture credentials.
      await test.step('Log in via /login with the registeredUser fixture credentials', async () => {
        await loginPage.goto();
        await loginPage.login(u.email, u.password);
        await expect(page).toHaveURL(homeUrl);
        await expect(header.loggedInAsUser(u.name)).toBeVisible();
      });

      // 2. Navigate to /products, add the first product, click 'View Cart', then click 'Proceed To Checkout'.
      await test.step("Navigate to /products, add the first product, click 'View Cart', then click 'Proceed To Checkout'", async () => {
        await productsPage.goto();
        await productsPage.addToCart(productsPage.card(0));
        await expect(productsPage.addedModal).toBeVisible();
        await expect(productsPage.addedModal).toContainText('Added!');
        await productsPage.viewCartLink.click();
        await expect(page).toHaveURL(/\/view_cart/);
        await cartPage.proceedToCheckout();
        await expect(page).toHaveURL(/\/checkout/);
        await expect(checkoutPage.addressDetailsHeading).toBeVisible();
      });

      // 3. Check the delivery address block.
      await test.step('Check the delivery address block field by field', async () => {
        await expectAddressBlock(checkoutPage.deliveryAddress, 'Your delivery address');
      });

      // 4. Repeat the same per-field checks on the billing block.
      await test.step('Repeat the same per-field checks on the billing block', async () => {
        await expectAddressBlock(checkoutPage.billingAddress, 'Your billing address');
        await expect(page).toHaveURL(/\/checkout/);
      });
    },
  );
});
