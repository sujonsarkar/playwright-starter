import { expect, test } from '../src/fixtures/test-fixtures';
import { storeProducts } from '../src/test-data/store-data';
import { sauceDemoUsers } from '../src/test-data/users';

/** @group regression */
test.describe('Cart page', { tag: '@regression' }, () => {
  /** @group smoke */
  test.describe('Smoke scenarios', { tag: '@smoke' }, () => {
    test('Adds multiple items and removes an item while updating the count', async ({
      loginPage,
      inventoryPage,
      cartPage,
    }) => {
      await loginPage.open();
      await loginPage.login(sauceDemoUsers.standard.username, sauceDemoUsers.standard.password);
      await inventoryPage.addToCart(storeProducts.backpack.name);
      await inventoryPage.addToCart(storeProducts.bikeLight.name);
      await inventoryPage.expectCartCount(2);

      await inventoryPage.openCart();
      await cartPage.expectLoaded();
      await cartPage.expectItemCount(2);
      await cartPage.expectItemPresent(storeProducts.backpack.name);
      await cartPage.expectItemPresent(storeProducts.bikeLight.name);
      await cartPage.remove(storeProducts.backpack.name);
      await cartPage.expectItemCount(1);
      await cartPage.expectItemAbsent(storeProducts.backpack.name);
      await cartPage.expectItemPresent(storeProducts.bikeLight.name);
      await expect(inventoryPage.cartBadge).toHaveText('1');
    });
  });
});
