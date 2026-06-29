import { createAction, Property } from '@activepieces/pieces-framework';
import { runGit } from '../exec';

// git -C <dir> status --short -> { exitCode, stdout, stderr }.
export const statusAction = createAction({
  name: 'status',
  displayName: 'Status',
  description: 'Run `git -C <dir> status --short`. Deterministic: execFile with a structured argv (no shell).',
  requireAuth: false,
  props: {
    dir: Property.ShortText({
      displayName: 'Repository dir',
      description: 'Path to the git working tree (used via `git -C <dir>`).',
      required: true,
    }),
  },
  async run(context) {
    const dir: string = String((context.propsValue as { dir?: unknown }).dir ?? '');
    return await runGit(['-C', dir, 'status', '--short']);
  },
});