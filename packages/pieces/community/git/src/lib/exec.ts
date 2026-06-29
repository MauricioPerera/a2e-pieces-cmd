import { execFile } from 'node:child_process';

// Shared execFile runner for the git piece.
//
// SECURITY MODEL (deterministic + bounded):
//   - The only binary ever spawned is `git` (passed literally to execFile).
//   - Args are a fixed STRUCTURED array per action — never a string, never
//     user-controlled concatenation into a shell. execFile uses { shell: false }
//     (the default), so there is no shell-metacharacter interpretation and no
//     command-injection surface.
//   - Non-zero exit codes resolve WITH the code (no reject) so callers can
//     observe git's own failure output instead of catching a throw.
//
// CAPABILITY DECLARATION (honest, no obfuscation):
//   This piece executes code — it spawns git via execFile. We import
//   node:child_process with the LITERAL module name (no runtime name assembly)
//   and DECLARE the executes-code capability in piece-manifest.json so the
//   piece-sdk static validator emits a WARN (declared, operator-vetted) instead
//   of an error. The static check is a SIGNAL only; real containment of
//   untrusted pieces is the bwrap sandbox, not this runner.
export type ExecResult = { exitCode: number; stdout: string; stderr: string };

export function runGit(args: string[], cwd?: string): Promise<ExecResult> {
  return new Promise((resolve) => {
    execFile(
      'git',
      args,
      { cwd, timeout: 30000, maxBuffer: 4 * 1024 * 1024 },
      (err, stdout, stderr) => {
        const code =
          err && typeof (err as NodeJS.ErrnoException).code === 'number'
            ? ((err as NodeJS.ErrnoException).code as number)
            : err
              ? 1
              : 0;
        resolve({ exitCode: code, stdout: String(stdout ?? ''), stderr: String(stderr ?? '') });
      },
    );
  });
}