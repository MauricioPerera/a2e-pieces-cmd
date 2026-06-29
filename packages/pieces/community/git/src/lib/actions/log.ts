import { createAction, Property } from '@activepieces/pieces-framework';
import { runGit } from '../exec';

// git -C <dir> log --oneline -n <max> -> { exitCode, stdout, stderr }.
export const logAction = createAction({
  name: 'log',
  displayName: 'Log',
  description: 'Run `git -C <dir> log --oneline -n <max>`. Deterministic: execFile with a structured argv (no shell).',
  requireAuth: false,
  props: {
    dir: Property.ShortText({
      displayName: 'Repository dir',
      description: 'Path to the git working tree (used via `git -C <dir>`).',
      required: true,
    }),
    max: Property.Number({
      displayName: 'Max entries',
      description: 'Number of log lines (-n). Defaults to 20.',
      required: false,
      defaultValue: 20,
    }),
  },
  async run(context) {
    const dir: string = String((context.propsValue as { dir?: unknown }).dir ?? '');
    const maxRaw: unknown = (context.propsValue as { max?: unknown }).max;
    const max: number = typeof maxRaw === 'number' && Number.isFinite(maxRaw) ? maxRaw : 20;
    return await runGit(['-C', dir, 'log', '--oneline', '-n', String(max)]);
  },
});