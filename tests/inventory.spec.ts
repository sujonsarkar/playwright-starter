import { expect, test } from '../src/fixtures/test-fixtures';
import { expectedInventoryProductCount } from '../src/test-data/store-data';
import { sauceDemoUsers } from '../src/test-data/users';

/** @group regression */
test.describe('Inventory page', { tag: '@regression' }, () => {
  /** @group smoke */
  test.describe('Smoke scenarios', { tag: '@smoke' }, () => {
    test('Sorts products by name and price in both directions', async ({
      loginPage,
      inventoryPage,
    }) => {
      await loginPage.open();
      await loginPage.login(sauceDemoUsers.standard.username, sauceDemoUsers.standard.password);
      await inventoryPage.expectLoaded();

      await inventoryPage.sortBy('az');
      const namesAscending = await inventoryPage.productNames();
      expect(namesAscending).toHaveLength(expectedInventoryProductCount);
      expect(namesAscending).toEqual([...namesAscending].sort((a, b) => a.localeCompare(b)));

      await inventoryPage.sortBy('za');
      const namesDescending = await inventoryPage.productNames();
      expect(namesDescending).toHaveLength(expectedInventoryProductCount);
      expect(namesDescending).toEqual([...namesDescending].sort((a, b) => b.localeCompare(a)));

      await inventoryPage.sortBy('lohi');
      const pricesAscending = await inventoryPage.productPrices();
      expect(pricesAscending).toHaveLength(expectedInventoryProductCount);
      expect(pricesAscending.every(Number.isFinite)).toBeTruthy();
      expect(pricesAscending).toEqual([...pricesAscending].sort((a, b) => a - b));

      await inventoryPage.sortBy('hilo');
      const pricesDescending = await inventoryPage.productPrices();
      expect(pricesDescending).toHaveLength(expectedInventoryProductCount);
      expect(pricesDescending).toEqual([...pricesDescending].sort((a, b) => b - a));
    });

    test('Problem user exposes duplicate product images', async ({ loginPage, inventoryPage }) => {
      await loginPage.open();
      await loginPage.login(sauceDemoUsers.problem.username, sauceDemoUsers.problem.password);
      await inventoryPage.expectLoaded();

      const imageSources = await inventoryPage.inventoryImageSources();
      expect(imageSources).toHaveLength(expectedInventoryProductCount);
      expect(new Set(imageSources).size).toBeLessThan(imageSources.length);
    });

    test('Logout returns to the login page', async ({ loginPage, inventoryPage }) => {
      await loginPage.open();
      await loginPage.login(sauceDemoUsers.standard.username, sauceDemoUsers.standard.password);
      await inventoryPage.expectLoaded();
      await inventoryPage.logout();
      await loginPage.expectLoginFormVisible();
      await expect(inventoryPage.page).toHaveURL(/\/$/);
    });

    test('Redirects unauthenticated users to login', async ({ loginPage, inventoryPage }) => {
      await inventoryPage.goto('/inventory.html');
      await loginPage.expectLoginFormVisible();
      await expect(inventoryPage.page).toHaveURL(/\/$/);
    });
  });
});
