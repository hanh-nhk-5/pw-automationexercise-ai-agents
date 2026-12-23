import type { Locator, Page } from '@playwright/test';
import { HeaderComponent } from './components/header.component';

export class HomePage {
  readonly header: HeaderComponent;
  readonly logo: Locator;
  readonly featuresItems: Locator;

  constructor(private readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.logo = page.getByRole('img', { name: 'Website for automation practice' });
    this.featuresItems = page.getByRole('heading', { name: 'Features Items' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }
}
