// Reusable piece bundler for the a2e-pieces-cmd repo.
// Bundles a piece's src/index.ts into the layout the Activepieces piece-loader
// resolves via AP_CUSTOM_PIECES_PATHS (and that T2 imports):
//   <outRoot>/pieces/@<scope>/piece-<name>-<version>/node_modules/@<scope>/piece-<name>/
//       package.json  (main -> index.cjs)
//       index.cjs
//
// Usage:
//   node build-piece-cmd.mjs <pieceDir> [outRoot]
//   node build-piece-cmd.mjs packages/pieces/community/shell        # -> <pieceDir>/dist
//   node build-piece-cmd.mjs packages/pieces/community/git ./out/git
//
// Reads piece name + version from <pieceDir>/package.json.
// Logic reused verbatim from packages/engine-adapter/build-piece.mjs (7 engine
// aliases + externals). No third-party deps are pulled into the bundle: only the
// framework via the alias map and node builtins.
import { createRequire } from 'module';
import os from 'os';
import path from 'path';
import fs from 'fs';

const AP_REPO = process.env.AP_REPO || path.join(os.homedir(), 'ap');
const AP = path.join(AP_REPO, 'packages');
const require = createRequire(import.meta.url);

const engineAliases = {
  '@activepieces/shared': path.join(AP, 'core/shared/src'),
  '@activepieces/pieces-framework': path.join(AP, 'pieces/framework/src'),
  '@activepieces/pieces-common': path.join(AP, 'pieces/common/src'),
  '@activepieces/core-utils': path.join(AP, 'core/utils/src'),
  '@activepieces/core-piece-types': path.join(AP, 'core/piece-types/src'),
  '@activepieces/core-formula': path.join(AP, 'core/formula/src'),
  '@activepieces/core-execution': path.join(AP, 'core/execution/src'),
};

export async function buildPiece(pieceDir, outRoot) {
  pieceDir = path.resolve(pieceDir);
  outRoot = outRoot ? path.resolve(outRoot) : path.join(pieceDir, 'dist');

  const pkg = JSON.parse(fs.readFileSync(path.join(pieceDir, 'package.json'), 'utf-8'));
  const PIECE = pkg.name; // e.g. @automators/piece-git
  const VERSION = pkg.version; // e.g. 0.1.0
  const src = path.join(pieceDir, 'src', 'index.ts');
  if (!fs.existsSync(src)) throw new Error(`no src/index.ts in ${pieceDir}`);

  const pkgDir = path.join(outRoot, 'pieces', `${PIECE}-${VERSION}`, 'node_modules', PIECE);
  fs.mkdirSync(pkgDir, { recursive: true });

  const esbuild = require(path.join(AP_REPO, 'node_modules/esbuild/lib/main.js'));
  const result = await esbuild.build({
    entryPoints: [src],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    outfile: path.join(pkgDir, 'index.cjs'),
    sourcemap: false,
    minify: false,
    alias: engineAliases,
    external: ['isolated-vm', 'utf-8-validate', 'bufferutil'],
    logLevel: 'warning',
  });

  if (result.warnings && result.warnings.length) {
    for (const w of result.warnings) console.error(`[esbuild warn] ${w.text}`);
  }

  fs.writeFileSync(
    path.join(pkgDir, 'package.json'),
    JSON.stringify({ name: PIECE, version: VERSION, main: './index.cjs' }, null, 2),
  );

  return { name: PIECE, version: VERSION, pkgDir, indexCjs: path.join(pkgDir, 'index.cjs'), outRoot };
}

// CLI mode
if (process.argv[1] && process.argv[1].endsWith('build-piece-cmd.mjs')) {
  const [, , pieceDir, outRoot] = process.argv;
  if (!pieceDir) {
    console.error('usage: node build-piece-cmd.mjs <pieceDir> [outRoot]');
    process.exit(1);
  }
  try {
    const r = await buildPiece(pieceDir, outRoot);
    console.log(`[build-piece-cmd] OK ${r.name}@${r.version} -> ${r.indexCjs}`);
    console.log(`[build-piece-cmd] AP_CUSTOM_PIECES_PATHS=${r.outRoot}`);
  } catch (e) {
    console.error(`[build-piece-cmd] FAIL ${pieceDir}:`, e.message);
    process.exit(2);
  }
}