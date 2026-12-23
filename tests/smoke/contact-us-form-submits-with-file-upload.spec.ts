// spec: specs/smoke-test-plan.md
// seed: tests/seed.spec.ts

import * as path from 'path';
import { test, expect } from '../../fixtures';

test.describe('Smoke Suite', () => {
  test('S12 Contact us form submits with file upload', { tag: '@smoke' }, async ({ contactPage, newUser, page }) => {
    const filePath = path.join(__dirname, '../../test-data/files/upload.txt');
    const subject = 'Smoke test subject';
    const message = 'Smoke test message sent by the automated suite.';

    const { nameInput, emailInput, subjectInput, messageInput, fileInput } = contactPage;

    // 1. Navigate to /contact_us with contactPage.goto().
    await test.step('Navigate to /contact_us with contactPage.goto()', async () => {
      await contactPage.goto();
      await expect(page).toHaveURL(/\/contact_us/);
      await expect(contactPage.getInTouchHeading).toBeVisible();
      await expect(nameInput).toBeVisible();
      await expect(emailInput).toBeVisible();
      await expect(subjectInput).toBeVisible();
      await expect(messageInput).toBeVisible();
      await expect(fileInput).toBeAttached();
      await expect(contactPage.submitButton).toBeVisible();
      await expect(nameInput).toHaveValue('');
      await expect(emailInput).toHaveValue('');
    });

    // 2. Fill name, email, subject and message, and attach upload.txt.
    await test.step('Fill name, email, subject and message, and attach test-data/files/upload.txt', async () => {
      await contactPage.fill({ name: newUser.name, email: newUser.email, subject, message, filePath });
      await expect(nameInput).toHaveValue(newUser.name);
      await expect(emailInput).toHaveValue(newUser.email);
      await expect(subjectInput).toHaveValue(subject);
      await expect(messageInput).toHaveValue(message);
      await expect(fileInput).toHaveValue(/upload\.txt$/);
    });

    // 3. Register the dialog handler BEFORE clicking Submit, then click 'Submit'.
    await test.step("Register the dialog handler BEFORE clicking Submit, then click 'Submit' (contactPage.submitAndConfirm)", async () => {
      const dialog = await contactPage.submitAndConfirm();
      expect(dialog.type).toBe('confirm');
      expect(dialog.message).toBe('Press OK to proceed!');

      await expect(contactPage.successMessage).toBeVisible();
      await expect(page).toHaveURL(/\/contact_us/);
      await expect(contactPage.successMessage).toHaveText('Success! Your details have been submitted successfully.');
      await expect(contactPage.homeButton).toBeVisible();
      await expect(contactPage.homeButton).toHaveAttribute('href', '/');
    });
  });
});
