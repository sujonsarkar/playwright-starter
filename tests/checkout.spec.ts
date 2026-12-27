import { test } from '../src/fixtures/test-fixtures';
import { storeProducts } from '../src/test-data/store-data';
import { sauceDemoUsers } from '../src/test-data/users';
import { FakerData } from '../src/utils/FakerData';

/** @group regression */
test.describe('Checkout page', { tag: '@regression' }, () => {
  /** @group smoke */
  test.describe('Smoke scenarios', { tag: '@smoke' }, () => {
    for (const missing of ['first name', 'last name', 'postal code'] as const) {
      test(`Shows an error when ${missing} is missing`, async ({
        loginPage,
        inventoryPage,
        cartPage,
        checkoutPage,
      }) => {
        const customer = await new FakerData().createCustomer();
        await loginPage.open();
        await loginPage.login(sauceDemoUsers.standard.username, sauceDemoUsers.standard.password);
        await inventoryPage.addToCart(storeProducts.backpack.name);
        await inventoryPage.openCart();
        await cartPage.checkout();

        const fields = {
          'first name': ['', customer.lastName, customer.postalCode],
          'last name': [customer.firstName, '', customer.postalCode],
          'postal code': [customer.firstName, customer.lastName, ''],
        } as const;
        const [firstName, lastName, postalCode] = fields[missing];
        await checkoutPage.fillCustomer(firstName, lastName, postalCode);
        await checkoutPage.continue();
        const errorLabel = missing.replace(/\b\w/g, (letter) => letter.toUpperCase());
        await checkoutPage.expectError(new RegExp(`${errorLabel} is required`));
        await checkoutPage.expectInformationStep();
      });
    }

    test('Calculates total from subtotal and tax in overview', async ({
      loginPage,
      inventoryPage,
      cartPage,
      checkoutPage,
    }) => {
      const customer = await new FakerData().createCustomer();
      await loginPage.open();
      await loginPage.login(sauceDemoUsers.standard.username, sauceDemoUsers.standard.password);
      await inventoryPage.addToCart(storeProducts.backpack.name);
      await inventoryPage.addToCart(storeProducts.bikeLight.name);
      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutPage.fillCustomer(customer.firstName, customer.lastName, customer.postalCode);
      await checkoutPage.continue();
      await checkoutPage.expectOverviewLoaded();
      await checkoutPage.expectPriceTotal();
    });
  });
});
