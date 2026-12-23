// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect, deleteThrowawayAccount } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test(
    'S02 Register new user, verify logged in, delete account',
    { tag: '@smoke' },
    async ({ newUser, loginPage, signupPage, accountStatusPage, header, page }) => {
      test.slow();
      const homeUrl = /^https:\/\/automationexercise\.com\/?(#.*)?$/;
      let created = false;
      let deleted = false;

      // 1. Navigate to /login with loginPage.goto().
      await test.step('Navigate to /login with loginPage.goto()', async () => {
        await loginPage.goto();
        await expect(loginPage.loginHeading).toBeVisible();
        await expect(loginPage.signupHeading).toBeVisible();
        await expect(page).toHaveTitle(/Signup \/ Login/);
      });

      // 2. Enter newUser.name and newUser.email in the signup form and click 'Signup'.
      await test.step("Enter newUser.name and newUser.email in the 'New User Signup!' form and click 'Signup'", async () => {
        await loginPage.startSignup(newUser.name, newUser.email);
        await expect(page).toHaveURL(/\/signup/);
        await expect(signupPage.accountInfoHeading).toBeVisible();
        await expect(signupPage.nameInput).toHaveValue(newUser.name);
        await expect(signupPage.emailInput).toHaveValue(newUser.email);
      });

      // From here on the account may exist: always clean up.
      try {
        // 3. Fill the account information form and click 'Create Account'.
        await test.step("Fill the account information form via signupPage.fillAccountInformation(newUser) and click 'Create Account'", async () => {
          await signupPage.fillAccountInformation(newUser);
          created = true;
          await signupPage.createAccount();
          await expect(page).toHaveURL(/\/account_created/);
          await expect(accountStatusPage.accountCreated).toHaveText(/account created!/i);
          await expect(accountStatusPage.continueButton).toBeVisible();
        });

        // 4. Click 'Continue'.
        await test.step("Click 'Continue'", async () => {
          await accountStatusPage.continue();
          await expect(page).toHaveURL(homeUrl);
          await expect(header.loggedInAsUser(newUser.name)).toBeVisible();
          await expect(header.logoutLink).toBeVisible();
          await expect(header.deleteAccountLink).toBeVisible();
          await expect(header.signupLoginLink).toHaveCount(0);
        });

        // 5. Click 'Delete Account' in the header.
        await test.step("Click 'Delete Account' in the header (header.deleteAccount)", async () => {
          await header.deleteAccount();
          await expect(page).toHaveURL(/\/delete_account/);
          await expect(accountStatusPage.accountDeleted).toHaveText(/account deleted!/i);
          deleted = true;
          await expect(accountStatusPage.accountDeletedMessage).toBeVisible();
        });

        // 6. Click 'Continue'.
        await test.step("Click 'Continue'", async () => {
          await accountStatusPage.continue();
          await expect(page).toHaveURL(homeUrl);
          await expect(header.signupLoginLink).toBeVisible();
          await expect(header.loggedInAs).toHaveCount(0);
        });
      } finally {
        // 7. Cleanup: if the account may exist but was not deleted by the test, delete it now.
        if (created && !deleted) {
          await deleteThrowawayAccount({ page, loginPage, header, accountStatusPage }, newUser);
        }
      }
    },
  );
});
