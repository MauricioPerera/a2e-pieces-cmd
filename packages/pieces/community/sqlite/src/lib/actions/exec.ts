import { createAction, Property } from '@activepieces/pieces-framework';
import { runSqlite } from '../exec';

// exec: same surface as query — `sqlite3 <db> <sql>` for DDL/DML. Structured argv.
// Kept as a distinct action name so flows can signal intent (write vs read) while
// the execution path is identical and deterministic.
export const execAction = createAction({
  name: 'exec',
  displayName: 'Exec',
  description: 'Run `sqlite3 <db> <sql>` for DDL/DML. Deterministic: execFile with a structured argv (no shell). Non-zero does not reject.',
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