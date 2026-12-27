import { test } from '../src/fixtures/test-fixtures';
import { invalidLoginData, sauceDemoUsers } from '../src/test-data/users';

/** @group regression */
test.describe('Login regression scenarios', { tag: '@regression' }, () => {
  /** @group smoke */
  test.describe('Smoke scenarios', { tag: '@smoke' }, () => {
    test('Loads the Sauce Demo login page', async ({ loginPage }) => {
      await loginPage.open();
      await loginPage.expectLoginFormVisible();
    });

    test('Logs in with valid credentials', async ({ loginPage, inventoryPage }) => {
      const username = process.env.TEST_USERNAME;
      const password = process.env.TEST_PASSWORD;

      test.skip(
        !username || !password,
        'Set TEST_USERNAME and TEST_PASSWORD to run the credential-based login test',
      );
      if (!username || !password) return;

      await loginPage.open();
      await loginPage.expectLoginFormVisible();
      await loginPage.login(username, password);
      await inventoryPage.expectLoaded();
    });

    test('Shows the lockout message for a locked out user', async ({ loginPage }) => {
      await loginPage.open();
      await loginPage.login(sauceDemoUsers.lockedOut.username, sauceDemoUsers.lockedOut.password);
      await loginPage.expectLoginError(/Sorry, this user has been locked out/);
    });
  });

  test('Rejects an invalid username', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(invalidLoginData.username, sauceDemoUsers.standard.password);
    await loginPage.expectLoginError(/Username and password do not match/);
  });

  test('Rejects an invalid password', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(sauceDemoUsers.standard.username, invalidLoginData.password);
    await loginPage.expectLoginError(/Username and password do not match/);
  });

  test('Rejects an invalid username and password', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(invalidLoginData.username, invalidLoginData.password);
    await loginPage.expectLoginError(/Username and password do not match/);
  });

  test('Requires a username', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login('', sauceDemoUsers.standard.password);
    await loginPage.expectLoginError(/Username is required/);
  });

  test('Requires a password', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(sauceDemoUsers.standard.username, '');
    await loginPage.expectLoginError(/Password is required/);
  });
});
