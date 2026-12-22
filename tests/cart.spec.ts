import { expect, test } from '../src/fixtures/test-fixtures';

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
      await loginPage.login('standard_user', 'secret_sauce');
      await inventoryPage.addToCart('Sauce Labs Backpack');
      await inventoryPage.addToCart('Sauce Labs Bike Light');
      await inventoryPage.expectCartCount(2);

      await inventoryPage.openCart();
      await cartPage.expectLoaded();
      await cartPage.expectItemCount(2);
      await cartPage.expectItemPresent('Sauce Labs Backpack');
      await cartPage.expectItemPresent('Sauce Labs Bike Light');
      await cartPage.remove('Sauce Labs Backpack');
      await cartPage.expectItemCount(1);
      await cartPage.expectItemAbsent('Sauce Labs Backpack');
      await cartPage.expectItemPresent('Sauce Labs Bike Light');
      await expect(inventoryPage.cartBadge).toHaveText('1');
    });
  });
});
