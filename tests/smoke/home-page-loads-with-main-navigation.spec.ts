// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S01 Home page loads with main navigation', { tag: '@smoke' }, async ({ homePage, header, page }) => {
    // 1. Navigate to '/' via homePage.goto().
    await test.step("Navigate to '/' via homePage.goto()", async () => {
      await homePage.goto();
      await expect(page).toHaveTitle(/Automation Exercise/);
      await expect(page).toHaveURL(/^https:\/\/automationexercise\.com\/?(#.*)?$/);
      await expect(homePage.logo).toBeVisible();
      await expect(homePage.featuresItems).toBeVisible();
    });

    // 2. Verify each main navigation link in the header is visible.
    await test.step('Verify each main navigation link in the header (header.nav) is visible', async () => {
      await expect(header.nav).toBeVisible();
      await expect(header.homeLink).toBeVisible();
      await expect(header.productsLink).toBeVisible();
      await expect(header.cartLink).toBeVisible();
      await expect(header.signupLoginLink).toBeVisible();
      await expect(header.testCasesLink).toBeVisible();
      await expect(header.apiTestingLink).toBeVisible();
      await expect(header.contactUsLink).toBeVisible();

      await expect(header.productsLink).toHaveAttribute('href', /\/products$/);
      await expect(header.cartLink).toHaveAttribute('href', /\/view_cart$/);
      await expect(header.signupLoginLink).toHaveAttribute('href', /\/login$/);
      await expect(header.testCasesLink).toHaveAttribute('href', /\/test_cases$/);
      await expect(header.apiTestingLink).toHaveAttribute('href', /\/api_list$/);
      await expect(header.contactUsLink).toHaveAttribute('href', /\/contact_us$/);
    });

    // 3. Verify logged-out state of the header.
    await test.step('Verify logged-out state of the header', async () => {
      await expect(header.signupLoginLink).toBeVisible();
      await expect(header.logoutLink).toHaveCount(0);
      await expect(header.deleteAccountLink).toHaveCount(0);
      await expect(header.loggedInAs).toHaveCount(0);
    });
  });
});
