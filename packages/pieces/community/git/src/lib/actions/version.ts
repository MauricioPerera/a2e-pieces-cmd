import { createAction } from '@activepieces/pieces-framework';
import { runGit } from '../exec';

// git --version -> { exitCode, stdout, stderr }. stdout contains "git version ...".
export const versionAction = createAction({
  name: 'version',
  displayName: 'Version',
  description: 'Run `git --version`. Returns { exitCode, stdout, stderr } (non-zero does not reject).',
  requireAuth: false,
  props: {},
  async run() {
    return await runGit(['--version']);
  },
});