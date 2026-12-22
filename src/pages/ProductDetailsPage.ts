import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailsPage extends BasePage {
  readonly name: Locator;
  readonly price: Locator;
  readonly description: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.locator('.inventory_details_name');
    this.price = page.locator('.inventory_details_price');
    this.description = page.locator('.inventory_details_desc');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/inventory-item\.html/);
    await expect(this.name).toBeVisible();
    await expect(this.price).toBeVisible();
    await expect(this.description).not.toBeEmpty();
  }
}
