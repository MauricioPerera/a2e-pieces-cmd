import { createPiece, PieceAuth } from '@activepieces/pieces-framework';
import { queryAction } from './lib/actions/query';
import { execAction } from './lib/actions/exec';

// Deterministic sqlite3 piece: every action runs ONLY the `sqlite3` binary with
// a fixed STRUCTURED argv `[db, sql]` (execFile, no shell). No generic shell
// surface, no allowlist of many tools — just sqlite3. Non-zero exit codes are
// returned, not thrown, so the agent can observe failures.
//
// NOTE: requires the `sqlite3` binary on the host. If absent, actions return a
// non-zero exitCode with an ENOENT message in stderr (no throw).
export const sqlite = createPiece({
  displayName: 'SQLite',
  description: 'Run sqlite3 with a db + sql via execFile (no shell). Deterministic: no injection surface.',
  auth: PieceAuth.None(),
  minimumSupportedRelease: '0.20.0',
  logoUrl: 'https://cdn.activepieces.com/pieces/new-core/json-helper.svg',
  authors: ['myorg'],
  actions: [queryAction, execAction],
  triggers: [],
});