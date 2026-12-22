import { expect, test } from '../src/fixtures/test-fixtures';

/** @group regression */
test.describe('Product details page', { tag: '@regression' }, () => {
  /** @group smoke */
  test.describe('Smoke scenarios', { tag: '@smoke' }, () => {
    test('Shows the selected product name, price, and description', async ({
      loginPage,
      inventoryPage,
      productDetailsPage,
    }) => {
      await loginPage.open();
      await loginPage.login('standard_user', 'secret_sauce');
      await inventoryPage.openProduct('Sauce Labs Backpack');
      await productDetailsPage.expectLoaded();
      await expect(productDetailsPage.name).toHaveText('Sauce Labs Backpack');
      await expect(productDetailsPage.price).toHaveText('$29.99');
      await expect(productDetailsPage.description).toContainText('Sly Pack');
    });
  });
});
