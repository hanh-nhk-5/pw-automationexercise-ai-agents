// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { createInvalidCredentials } from '../../test-data/user.factory';

test.describe('Smoke Suite', () => {
  test('S05 Invalid login shows error', { tag: '@smoke' }, async ({ loginPage, header, page }) => {
    const credentials = createInvalidCredentials();

    // 1. Navigate to /login.
    await test.step('Navigate to /login', async () => {
      await loginPage.goto();
      await expect(loginPage.loginHeading).toBeVisible();
    });

    // 2. Enter the non-existent email and wrong password and click 'Login'.
    await test.step("Enter the non-existent email and wrong password in the login form and click 'Login'", async () => {
      await loginPage.login(credentials.email, credentials.password);
      await expect(loginPage.loginError).toBeVisible();
      await expect(page).toHaveURL(/\/login/);
      await expect(loginPage.loginHeading).toBeVisible();
      await expect(header.loggedInAs).toHaveCount(0);
    });
  });
});
