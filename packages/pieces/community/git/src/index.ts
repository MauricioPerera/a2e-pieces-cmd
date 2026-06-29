import { createPiece, PieceAuth } from '@activepieces/pieces-framework';
import { versionAction } from './lib/actions/version';
import { cloneAction } from './lib/actions/clone';
import { logAction } from './lib/actions/log';
import { statusAction } from './lib/actions/status';

// Deterministic git piece: every action runs ONLY the `git` binary with a fixed
// STRUCTURED argv (execFile, no shell). No generic shell surface, no allowlist
// of many tools — just git with known arg shapes. Non-zero exit codes are
// returned, not thrown, so the agent can observe failures.
export const git = createPiece({
  displayName: 'Git',
  description: 'Run git with structured arguments via execFile (no shell). Deterministic: no injection surface.',
  auth: PieceAuth.None(),
  minimumSupportedRelease: '0.20.0',
  logoUrl: 'https://cdn.activepieces.com/pieces/new-core/json-helper.svg',
  authors: ['myorg'],
  actions: [versionAction, cloneAction, logAction, statusAction],
  triggers: [],
});