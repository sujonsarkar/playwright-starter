export type MySqlRow = Record<string, unknown>;

export type MySqlExecutionResult = {
  affectedRows: number;
};

export interface MySqlExecutor {
  query<T extends MySqlRow>(sql: string, parameters: readonly unknown[]): Promise<T[]>;
  execute(sql: string, parameters: readonly unknown[]): Promise<MySqlExecutionResult>;
}

/** Small parameterized-query wrapper that can be backed by a MySQL client. */
export class MySqlUtil {
  constructor(private readonly executor: MySqlExecutor) {}

  async query<T extends MySqlRow>(sql: string, parameters: readonly unknown[] = []): Promise<T[]> {
    return this.executor.query<T>(sql, parameters);
  }

  async findOne<T extends MySqlRow>(
    sql: string,
    parameters: readonly unknown[] = [],
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, parameters);
    return rows[0] ?? null;
  }

  async execute(sql: string, parameters: readonly unknown[] = []): Promise<MySqlExecutionResult> {
    return this.executor.execute(sql, parameters);
  }
}
