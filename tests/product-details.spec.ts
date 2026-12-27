import { expect, test } from '../src/fixtures/test-fixtures';
import { storeProducts } from '../src/test-data/store-data';
import { sauceDemoUsers } from '../src/test-data/users';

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
      await loginPage.login(sauceDemoUsers.standard.username, sauceDemoUsers.standard.password);
      await inventoryPage.openProduct(storeProducts.backpack.name);
      await productDetailsPage.expectLoaded();
      await expect(productDetailsPage.name).toHaveText(storeProducts.backpack.name);
      await expect(productDetailsPage.price).toHaveText(storeProducts.backpack.price);
      await expect(productDetailsPage.description).toContainText(
        storeProducts.backpack.descriptionText,
      );
    });
  });
});
