import { Page } from '@playwright/test';

/**
 * BasePage — every Page Object extends this.
 * Keeps shared navigation in one place so page objects stay consistent.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path);
  }
}
