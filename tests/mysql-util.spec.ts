import { expect, test } from '../src/fixtures/test-fixtures';
import { MySqlExecutionResult, MySqlExecutor, MySqlRow, MySqlUtil } from '../src/utils/mySqlUtil';

class FakeMySqlExecutor implements MySqlExecutor {
  readonly calls: Array<{
    sql: string;
    parameters: readonly unknown[];
    method: 'query' | 'execute';
  }> = [];
  rows: MySqlRow[] = [];
  affectedRows = 0;

  async query<T extends MySqlRow>(sql: string, parameters: readonly unknown[]): Promise<T[]> {
    this.calls.push({ sql, parameters, method: 'query' });
    return this.rows as T[];
  }

  async execute(sql: string, parameters: readonly unknown[]): Promise<MySqlExecutionResult> {
    this.calls.push({ sql, parameters, method: 'execute' });
    return { affectedRows: this.affectedRows };
  }
}

test.describe('Running MySqlUtil dummy tests', { tag: ['@mysql', '@regression'] }, () => {
  test('FindOne returns the first row and forwards bound parameters', async () => {
    const executor = new FakeMySqlExecutor();
    executor.rows = [{ id: 7, email: 'sample@example.test' }];
    const database = new MySqlUtil(executor);

    const row = await database.findOne<{ id: number; email: string }>(
      'SELECT id, email FROM users WHERE email = ?',
      ['sample@example.test'],
    );

    expect(row).toEqual({ id: 7, email: 'sample@example.test' });
    expect(executor.calls[0]).toEqual({
      sql: 'SELECT id, email FROM users WHERE email = ?',
      parameters: ['sample@example.test'],
      method: 'query',
    });
  });

  test('FindOne returns null when no row matches', async () => {
    const database = new MySqlUtil(new FakeMySqlExecutor());

    await expect(database.findOne('SELECT id FROM users WHERE id = ?', [404])).resolves.toBeNull();
  });

  test('Execute returns the affected row count', async () => {
    const executor = new FakeMySqlExecutor();
    executor.affectedRows = 1;
    const database = new MySqlUtil(executor);

    const result = await database.execute('UPDATE users SET active = ? WHERE id = ?', [true, 7]);

    expect(result.affectedRows).toBe(1);
  });
});
