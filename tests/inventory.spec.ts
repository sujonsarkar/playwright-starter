import { expect, test } from '../src/fixtures/test-fixtures';

const username = 'standard_user';
const password = 'secret_sauce';

/** @group regression */
test.describe('Inventory page', { tag: '@regression' }, () => {
  /** @group smoke */
  test.describe('Smoke scenarios', { tag: '@smoke' }, () => {
    test('Sorts products by name and price in both directions', async ({
      loginPage,
      inventoryPage,
    }) => {
      await loginPage.open();
      await loginPage.login(username, password);
      await inventoryPage.expectLoaded();

      await inventoryPage.sortBy('az');
      const namesAscending = await inventoryPage.productNames();
      expect(namesAscending).toHaveLength(6);
      expect(namesAscending).toEqual([...namesAscending].sort((a, b) => a.localeCompare(b)));

      await inventoryPage.sortBy('za');
      const namesDescending = await inventoryPage.productNames();
      expect(namesDescending).toHaveLength(6);
      expect(namesDescending).toEqual([...namesDescending].sort((a, b) => b.localeCompare(a)));

      await inventoryPage.sortBy('lohi');
      const pricesAscending = await inventoryPage.productPrices();
      expect(pricesAscending).toHaveLength(6);
      expect(pricesAscending.every(Number.isFinite)).toBeTruthy();
      expect(pricesAscending).toEqual([...pricesAscending].sort((a, b) => a - b));

      await inventoryPage.sortBy('hilo');
      const pricesDescending = await inventoryPage.productPrices();
      expect(pricesDescending).toHaveLength(6);
      expect(pricesDescending).toEqual([...pricesDescending].sort((a, b) => b - a));
    });

    test('Problem user exposes duplicate product images', async ({ loginPage, inventoryPage }) => {
      await loginPage.open();
      await loginPage.login('problem_user', password);
      await inventoryPage.expectLoaded();

      const imageSources = await inventoryPage.inventoryImageSources();
      expect(imageSources).toHaveLength(6);
      expect(new Set(imageSources).size).toBeLessThan(imageSources.length);
    });

    test('Logout returns to the login page', async ({ loginPage, inventoryPage }) => {
      await loginPage.open();
      await loginPage.login(username, password);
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
