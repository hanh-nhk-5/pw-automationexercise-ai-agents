// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S03 Valid login shows Logged in as name', { tag: '@smoke' }, async ({ registeredUser, loginPage, header, page }) => {
    // 1. Navigate to /login.
    await test.step('Navigate to /login', async () => {
      await loginPage.goto();
      await expect(loginPage.loginHeading).toBeVisible();
      await expect(header.signupLoginLink).toBeVisible();
      await expect(header.loggedInAs).toHaveCount(0);
    });

    // 2. Enter registeredUser.email and registeredUser.password and click 'Login'.
    await test.step("Enter registeredUser.email and registeredUser.password in the login form and click 'Login'", async () => {
      await loginPage.login(registeredUser.email, registeredUser.password);
      await expect(page).toHaveURL(/^https:\/\/automationexercise\.com\/?(#.*)?$/);
      await expect(header.loggedInAsUser(registeredUser.name)).toBeVisible();
      await expect(header.logoutLink).toBeVisible();
      await expect(header.deleteAccountLink).toBeVisible();
      await expect(header.signupLoginLink).toHaveCount(0);
      await expect(loginPage.loginError).toBeHidden();
    });
  });
});
