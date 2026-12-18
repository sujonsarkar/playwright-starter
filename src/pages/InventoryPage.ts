import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  readonly vehicleCount: Locator;

  constructor(page: Page) {
    super(page);
    this.vehicleCount = page.getByText(/^\d+\s+Vehicles$/);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/inventory(?:[/?]|$)/);
    await expect(this.vehicleCount).toBeVisible();
  }
}
