import type { Locator, Page } from '@playwright/test';

/** Top navigation bar shared by every page. */
export class HeaderComponent {
  readonly nav: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly signupLoginLink: Locator;
  readonly testCasesLink: Locator;
  readonly apiTestingLink: Locator;
  readonly contactUsLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly loggedInAs: Locator;

  constructor(private readonly page: Page) {
    this.nav = page.locator('#header .shop-menu');
    this.homeLink = this.nav.getByRole('link', { name: 'Home' });
    this.productsLink = this.nav.getByRole('link', { name: 'Products' });
    this.cartLink = this.nav.getByRole('link', { name: 'Cart' });
    this.signupLoginLink = this.nav.getByRole('link', { name: 'Signup / Login' });
    this.testCasesLink = this.nav.getByRole('link', { name: 'Test Cases' });
    this.apiTestingLink = this.nav.getByRole('link', { name: 'API Testing' });
    this.contactUsLink = this.nav.getByRole('link', { name: 'Contact us' });
    this.logoutLink = this.nav.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = this.nav.getByRole('link', { name: 'Delete Account' });
    this.loggedInAs = this.nav.getByText('Logged in as');
  }

  /** "Logged in as <name>" entry for a specific user. */
  loggedInAsUser(name: string): Locator {
    return this.nav.getByText(`Logged in as ${name}`);
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
  }

  async deleteAccount(): Promise<void> {
    await this.deleteAccountLink.click();
  }
}
