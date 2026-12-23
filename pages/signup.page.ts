import type { Locator, Page } from '@playwright/test';
import type { UserData } from '../test-data/user.factory';

/** /signup — "Enter Account Information" form shown after the initial signup step. */
export class SignupPage {
  readonly accountInfoHeading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly createAccountButton: Locator;

  constructor(private readonly page: Page) {
    this.accountInfoHeading = page.getByRole('heading', { name: 'Enter Account Information' });
    this.nameInput = page.locator('[data-qa="name"]');
    this.emailInput = page.locator('[data-qa="email"]');
    this.createAccountButton = page.locator('[data-qa="create-account"]');
  }

  private field(dataQa: string): Locator {
    return this.page.locator(`[data-qa="${dataQa}"]`);
  }

  async fillAccountInformation(user: UserData): Promise<void> {
    await this.page.getByRole('radio', { name: `${user.title}.` }).check();
    await this.field('password').fill(user.password);
    await this.field('days').selectOption(user.birthDay);
    await this.field('months').selectOption({ label: user.birthMonth });
    await this.field('years').selectOption(user.birthYear);
    await this.field('first_name').fill(user.firstName);
    await this.field('last_name').fill(user.lastName);
    await this.field('company').fill(user.company);
    await this.field('address').fill(user.address);
    await this.field('address2').fill(user.address2);
    await this.field('country').selectOption({ label: user.country });
    await this.field('state').fill(user.state);
    await this.field('city').fill(user.city);
    await this.field('zipcode').fill(user.zipcode);
    await this.field('mobile_number').fill(user.mobileNumber);
  }

  async createAccount(): Promise<void> {
    await this.createAccountButton.click();
  }
}
