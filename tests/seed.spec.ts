import { test, expect } from '../fixtures';

test.describe('Test group', () => {
  test('seed', async ({ homePage }) => {
    // Blank, logged-out state on the home page; ad/tracker hosts are blocked by the auto fixture.
    await homePage.goto();
    await expect(homePage.logo).toBeVisible();
    // generate code here.
  });
});
