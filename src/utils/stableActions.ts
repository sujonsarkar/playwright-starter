import { Download, Locator, Page, Response, expect } from '@playwright/test';

export class StableActions {
  constructor(private readonly page: Page) {}

  async waitUntil(
    condition: () => boolean | Promise<boolean>,
    timeout = 5_000,
    interval = 100,
  ): Promise<void> {
    await expect.poll(condition, { timeout, intervals: [interval] }).toBe(true);
  }

  async isElementDisplayed(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  async isElementPresent(locator: Locator): Promise<boolean> {
    return (await locator.count()) > 0;
  }

  async waitUntilElementIsPresent(locator: Locator, timeout = 5_000): Promise<void> {
    await locator.waitFor({ state: 'attached', timeout });
  }

  async waitUntilElementIsVisible(locator: Locator, timeout = 5_000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async switchToOtherWindowTabOpened(locator: Locator, timeout = 30_000): Promise<Page> {
    const [newPage] = await Promise.all([
      this.page.waitForEvent('popup', { timeout }),
      locator.click(),
    ]);
    await newPage.waitForLoadState('domcontentloaded', { timeout });
    return newPage;
  }

  async clearTextInput(locator: Locator): Promise<void> {
    await locator.fill('');
    await expect(locator).toHaveValue('');
  }

  async clickAndWaitForResponse(
    locator: Locator,
    responseMatcher: (response: Response) => boolean,
    timeout = 30_000,
  ): Promise<Response> {
    const [response] = await Promise.all([
      this.page.waitForResponse(responseMatcher, { timeout }),
      locator.click(),
    ]);
    return response;
  }

  async clickAndWaitForURL(
    locator: Locator,
    url: string | RegExp,
    timeout = 30_000,
  ): Promise<void> {
    await Promise.all([this.page.waitForURL(url, { timeout }), locator.click()]);
  }

  async clickAndWaitForDownload(locator: Locator, timeout = 30_000): Promise<Download> {
    const [download] = await Promise.all([
      this.page.waitForEvent('download', { timeout }),
      locator.click(),
    ]);
    return download;
  }

  async fillAndVerify(locator: Locator, value: string, timeout = 5_000): Promise<void> {
    await locator.fill(value);
    await expect(locator).toHaveValue(value, { timeout });
  }

  async selectOptionAndVerify(locator: Locator, value: string, timeout = 5_000): Promise<void> {
    await locator.selectOption(value);
    await expect(locator).toHaveValue(value, { timeout });
  }
}
