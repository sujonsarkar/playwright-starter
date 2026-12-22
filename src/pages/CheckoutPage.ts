import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;
  readonly finishButton: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.errorMessage = page.locator('[data-test="error"]');
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.subtotal = page.locator('[data-test="subtotal-label"]');
    this.tax = page.locator('[data-test="tax-label"]');
    this.total = page.locator('[data-test="total-label"]');
  }

  async fillCustomer(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async expectError(message: RegExp): Promise<void> {
    await expect(this.errorMessage).toContainText(message);
  }

  async expectInformationStep(): Promise<void> {
    await expect(this.page).toHaveURL(/\/checkout-step-one\.html/);
    await expect(this.firstNameInput).toBeVisible();
    await expect(this.lastNameInput).toBeVisible();
    await expect(this.postalCodeInput).toBeVisible();
  }

  async expectOverviewLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/checkout-step-two\.html/);
    await expect(this.finishButton).toBeVisible();
  }

  async expectPriceTotal(): Promise<void> {
    const parseAmount = async (locator: Locator): Promise<number> => {
      const text = await locator.textContent();
      return Number(text?.match(/\$([\d.]+)/)?.[1]);
    };
    const itemPrices = await this.page
      .locator('[data-test="inventory-item-price"]')
      .allTextContents();
    expect(itemPrices).toHaveLength(2);
    const itemSum = itemPrices.reduce((sum, price) => sum + Number(price.replace('$', '')), 0);
    const subtotal = await parseAmount(this.subtotal);
    const tax = await parseAmount(this.tax);
    const total = await parseAmount(this.total);
    expect(Number.isFinite(subtotal)).toBeTruthy();
    expect(Number.isFinite(tax)).toBeTruthy();
    expect(Number.isFinite(total)).toBeTruthy();
    expect(subtotal).toBeCloseTo(itemSum, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
    expect(subtotal).toBe(39.98);
    expect(tax).toBe(3.2);
    expect(total).toBe(43.18);
  }
}
