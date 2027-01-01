import { expect, test } from '../src/fixtures/test-fixtures';
import { ApiHelper } from '../src/utils/api';

test.describe('Sauce Demo HTTP checks', { tag: ['@api', '@regression'] }, () => {
  test('Verify the login page from root endpoint', async ({ request }) => {
    const api = new ApiHelper(request);
    const response = await api.get('/');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/html');
    expect(await response.text()).toContain('Swag Labs');
  });
});
