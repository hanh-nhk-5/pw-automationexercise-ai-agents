// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S06 Register with existing email shows error', { tag: '@smoke' }, async ({ registeredUser, loginPage, signupPage, page }) => {
    // 1. Navigate to /login.
    await test.step('Navigate to /login', async () => {
      await loginPage.goto();
      await expect(loginPage.signupHeading).toBeVisible();
    });

    // 2. Enter a name and registeredUser.email in the signup form and click 'Signup'.
    await test.step("In the 'New User Signup!' form enter any name and registeredUser.email, then click 'Signup'", async () => {
      await loginPage.startSignup('Duplicate Tester', registeredUser.email);
      await expect(loginPage.signupError).toBeVisible();
      await expect(page).toHaveURL(/\/signup/);
      await expect(loginPage.signupHeading).toBeVisible();
      await expect(signupPage.accountInfoHeading).toHaveCount(0);
    });
  });
});
