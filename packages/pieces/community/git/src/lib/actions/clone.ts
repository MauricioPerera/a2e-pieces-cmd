import { createAction, Property } from '@activepieces/pieces-framework';
import { runGit } from '../exec';

// git clone <url> [dir] -> { exitCode, stdout, stderr }. Structured argv only.
export const cloneAction = createAction({
  name: 'clone',
  displayName: 'Clone',
  description: 'Run `git clone <url> [dir]`. Deterministic: execFile with a structured argv (no shell).',
  requireAuth: false,
  props: {
    url: Property.ShortText({
      displayName: 'Repository URL',
      description: 'URL to clone (passed as a single argv element, no shell).',
      required: true,
    }),
    dir: Property.ShortText({
      displayName: 'Target dir',
      description: 'Optional target directory.',
      required: false,
    }),
  },
  async run(context) {
    const url: string = String((context.propsValue as { url?: unknown }).url ?? '');
    const dir: string | undefined = (context.propsValue as { dir?: string }).dir || undefined;
    const args = ['clone', url, ...(dir ? [dir] : [])];
    return await runGit(args);
  },
});