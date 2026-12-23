// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S04 Logout returns to login page', { tag: '@smoke' }, async ({ registeredUser, loginPage, header, page }) => {
    // 1. Navigate to /login and log in with registeredUser credentials.
    await test.step('Navigate to /login and log in with registeredUser credentials', async () => {
      await loginPage.goto();
      await loginPage.login(registeredUser.email, registeredUser.password);
      await expect(header.loggedInAsUser(registeredUser.name)).toBeVisible();
      await expect(header.logoutLink).toBeVisible();
    });

    // 2. Click 'Logout' in the header.
    await test.step("Click 'Logout' in the header (header.logout)", async () => {
      await header.logout();
      await expect(page).toHaveURL(/\/login/);
      await expect(loginPage.loginHeading).toBeVisible();
      await expect(header.loggedInAs).toHaveCount(0);
      await expect(header.signupLoginLink).toBeVisible();
      await expect(header.logoutLink).toHaveCount(0);
      await expect(header.deleteAccountLink).toHaveCount(0);
    });
  });
});
