import { test as base, expect, type Page } from '@playwright/test';
import { blockAds } from './ad-blocker';
import { HeaderComponent } from '../pages/components/header.component';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { SignupPage } from '../pages/signup.page';
import { AccountStatusPage } from '../pages/account-status.page';
import { ProductsPage } from '../pages/products.page';
import { ProductDetailPage } from '../pages/product-detail.page';
import { CartPage, parsePrice } from '../pages/cart.page';
import { ContactPage } from '../pages/contact.page';
import { CheckoutPage } from '../pages/checkout.page';
import { PaymentPage } from '../pages/payment.page';
import { OrderPlacedPage } from '../pages/order-placed.page';
import { createUser, type UserData } from '../test-data/user.factory';

type Fixtures = {
  blockAds: void;
  header: HeaderComponent;
  homePage: HomePage;
  loginPage: LoginPage;
  signupPage: SignupPage;
  accountStatusPage: AccountStatusPage;
  productsPage: ProductsPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  contactPage: ContactPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
  orderPlacedPage: OrderPlacedPage;
  /** Fresh unique user data; nothing is created on the site. */
  newUser: UserData;
  /** A user registered through the UI and then logged out; deleted on teardown. */
  registeredUser: UserData;
};

export const test = base.extend<Fixtures>({
  blockAds: [
    async ({ page }, use) => {
      await blockAds(page);
      await use();
    },
    { auto: true },
  ],

  header: async ({ page }, use) => use(new HeaderComponent(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  accountStatusPage: async ({ page }, use) => use(new AccountStatusPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),
  orderPlacedPage: async ({ page }, use) => use(new OrderPlacedPage(page)),

  newUser: async ({}, use) => use(createUser()),

  registeredUser: [async ({ page, loginPage, signupPage, accountStatusPage, header }, use) => {
    const user = createUser();
    let created = false;

    try {
      await base.step('Setup: register throwaway user', async () => {
        await loginPage.goto();
        await loginPage.startSignup(user.name, user.email);
        await expect(signupPage.accountInfoHeading).toBeVisible();
        await signupPage.fillAccountInformation(user);
        // From here the account may exist (even if the click times out after the server
        // created it), so it must be cleaned up even if setup fails.
        created = true;
        await signupPage.createAccount();
        await expect(accountStatusPage.accountCreated).toBeVisible();
        await accountStatusPage.continue();
        await expect(header.loggedInAsUser(user.name)).toBeVisible();
        await header.logout();
        await expect(loginPage.loginHeading).toBeVisible();
      });

      await use(user);
    } finally {
      if (created) {
        await deleteThrowawayAccount({ page, loginPage, header, accountStatusPage }, user);
      }
    }
  }, { timeout: 60_000 }],
});

/**
 * Best-effort deletion of a throwaway account, used by fixture teardown and by specs
 * that create their own account. Logs in again if needed. Never throws, so it cannot
 * mask the test's own failure; a failure is logged and recorded as a
 * `cleanup-failed` annotation (orphans are identifiable by their `pw_` email prefix).
 */
export async function deleteThrowawayAccount(
  pages: { page: Page; loginPage: LoginPage; header: HeaderComponent; accountStatusPage: AccountStatusPage },
  user: Pick<UserData, 'email' | 'password'>,
): Promise<void> {
  const { page, loginPage, header, accountStatusPage } = pages;
  await base.step(`Cleanup: delete throwaway account ${user.email}`, async () => {
    // The public site intermittently serves a "queue full" page for a few seconds, so
    // retry a few times with bounded waits instead of one attempt that blocks until timeout.
    const attempts = 3;
    const stepTimeout = 10_000;
    let lastError: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        await page.waitForLoadState('domcontentloaded');
        if (!(await header.deleteAccountLink.isVisible())) {
          await loginPage.goto();
          await expect(loginPage.loginEmail).toBeVisible({ timeout: stepTimeout });
          await loginPage.login(user.email, user.password);
          await expect(header.deleteAccountLink).toBeVisible({ timeout: stepTimeout });
        }
        await header.deleteAccount();
        await expect(accountStatusPage.accountDeleted).toBeVisible({ timeout: stepTimeout });
        return;
      } catch (error) {
        lastError = error;
      }
    }
    const message = `Cleanup failed for throwaway account ${user.email} after ${attempts} attempts: ${String(lastError)}`;
    console.warn(message);
    base.info().annotations.push({ type: 'cleanup-failed', description: message });
  });
}

export { expect, parsePrice };
export type { UserData };
export type { Locator } from '@playwright/test';
