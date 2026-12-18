import { test } from '../src/fixtures/test-fixtures';

test('user can submit login credentials', async ({ loginPage, inventoryPage }) => {
  const username = process.env.TEST_USERNAME;
  const password = process.env.TEST_PASSWORD;

  test.skip(
    !process.env.CI && (!username || !password),
    'Set TEST_USERNAME and TEST_PASSWORD to run the credential-based login test',
  );

  if (!username || !password) {
    throw new Error('CI requires TEST_USERNAME and TEST_PASSWORD for the login test');
  }

  await loginPage.open();
  await loginPage.expectLoginFormVisible();
  await loginPage.login(username, password);
  await inventoryPage.expectLoaded();
});
