import { createAction, Property } from '@activepieces/pieces-framework';
import { runSqlite } from '../exec';

// sqlite3 <db> <sql> -> { exitCode, stdout, stderr }. Structured argv only.
// <db> is a path to a .db file or ":memory:"; <sql> is the SQL statement(s).
export const queryAction = createAction({
  name: 'query',
  displayName: 'Query',
  description: 'Run `sqlite3 <db> <sql>` (SELECT / DDL / DML). Deterministic: execFile with a structured argv (no shell). Non-zero does not reject.',
  requireAuth: false,
  props: {
    db: Property.ShortText({
      displayName: 'Database',
      description: 'Path to the .db file, or ":memory:" for an in-memory DB.',
      required: true,
    }),
    sql: Property.LongText({
      displayName: 'SQL',
      description: 'SQL statement(s) to run.',
      required: true,
    }),
  },
  async run(context) {
    const db: string = String((context.propsValue as { db?: unknown }).db ?? '');
    const sql: string = String((context.propsValue as { sql?: unknown }).sql ?? '');
    return await runSqlite([db, sql]);
  },
});