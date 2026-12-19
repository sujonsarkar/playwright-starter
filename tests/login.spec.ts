import { test } from '../src/fixtures/test-fixtures';

test('Verify sauce demo login page is loading properly @smoke', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.expectLoginFormVisible();
});

test('Verify user can successfully log in with valid credentials @smoke', async ({
  loginPage,
  inventoryPage,
}) => {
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

test('Verify user cannot log in with an invalid username', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login('invalid_user', 'secret_sauce');
  await loginPage.expectLoginError(/Username and password do not match/);
});

test('Verify user cannot log in with an invalid password', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login('standard_user', 'invalid_password');
  await loginPage.expectLoginError(/Username and password do not match/);
});

test('Verify user cannot log in with an invalid username and password', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login('invalid_user', 'invalid_password');
  await loginPage.expectLoginError(/Username and password do not match/);
});

test('Verify user cannot log in without a username', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login('', 'secret_sauce');
  await loginPage.expectLoginError(/Username is required/);
});

test('Verify user cannot log in without a password', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login('standard_user', '');
  await loginPage.expectLoginError(/Password is required/);
});
