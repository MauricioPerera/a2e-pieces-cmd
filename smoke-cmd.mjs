// Direct-bundle smoke for a2e-pieces-cmd.
// Loads each built index.cjs, resolves the piece, and calls action.run with a
// mock { propsValue } context — the same shape the engine passes. Prints the
// REAL action output (no stubs). execFile runs on the host, so git/echo are
// exercised for real; sqlite3 is exercised only if present on the host.
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = '/tmp/a2e-pieces-cmd/packages/pieces/community';
const bundle = (p) =>
  path.join(ROOT, p, 'dist', 'pieces', `@automators/piece-${p}-0.1.0`, 'node_modules', `@automators/piece-${p}`, 'index.cjs');

function actionOf(modExport, actionName) {
  const piece = modExport;
  const a = piece._actions[actionName];
  if (!a || typeof a.run !== 'function') throw new Error(`action ${actionName} missing run`);
  return a;
}

async function run(modExport, actionName, propsValue) {
  const a = actionOf(modExport, actionName);
  return await a.run({ propsValue });
}

async function main() {
  let failures = 0;
  const check = (label, cond, detail) => {
    const ok = !!cond;
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${label}${detail ? ' :: ' + detail : ''}`);
    if (!ok) failures++;
  };

  // --- shell.run echo ["hi"] ---
  const shell = require(bundle('shell')).shell;
  const s = await run(shell, 'run', { bin: 'echo', args: ['hi'], cwd: undefined });
  console.log('shell.run echo hi =>', JSON.stringify(s));
  check('shell.run stdout==="hi"', s.stdout.trim() === 'hi', JSON.stringify(s.stdout));

  // --- git.version ---
  const git = require(bundle('git')).git;
  const v = await run(git, 'version', {});
  console.log('git.version =>', JSON.stringify(v));
  check('git.version stdout contains "git version"', String(v.stdout).includes('git version'), JSON.stringify(v.stdout));

  // --- git.status on a real repo (/tmp/a2e-pieces-cmd is not a git repo; expect
  // non-zero exit, no throw) — exercises the non-reject path + -C arg shape. ---
  const st = await run(git, 'status', { dir: '/tmp/a2e-pieces-cmd' });
  console.log('git.status /tmp/a2e-pieces-cmd =>', JSON.stringify(st));
  check('git.status non-zero (not a git repo) did not throw', typeof st.exitCode === 'number', String(st.exitCode));

  // --- sqlite.query { db:":memory:", sql:"SELECT 1+1;" } ---
  const sqlite = require(bundle('sqlite')).sqlite;
  const q = await run(sqlite, 'query', { db: ':memory:', sql: 'SELECT 1+1;' });
  console.log('sqlite.query SELECT 1+1 =>', JSON.stringify(q));
  if (q.exitCode === 0) {
    check('sqlite.query stdout==="2"', q.stdout.trim() === '2', JSON.stringify(q.stdout));
  } else {
    // Honest: sqlite3 binary absent on this host -> ENOENT, exitCode 1.
    check('sqlite.query (sqlite3 binary present?)', false, `exitCode=${q.exitCode} stderr=${JSON.stringify(q.stderr).slice(0,140)}`);
    console.log('NOTE: sqlite3 binary not available on host -> sqlite smoke PENDING (piece still validates+bundles).');
  }

  console.log(`\nSMOKE RESULT: ${failures === 0 ? 'OK' : 'FAIL'} (${failures} failure(s))`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error('smoke harness error:', e.stack || e);
  process.exit(3);
});