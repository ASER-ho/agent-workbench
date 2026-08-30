// Backward-compatible delegate to the full `aw` CLI.
// `aw verify` is now the canonical form; this file keeps old invocations working:
//   node --experimental-strip-types scripts/aw-verify-cli.mts <cwd> --contract <file> ...
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const cli = join(here, 'aw-cli.mts')

// Re-spawn as `aw-cli verify <args...>` so the delegate needs no duplicate logic.
const result = spawnSync(
  process.execPath,
  ['--experimental-strip-types', '--no-warnings', cli, 'verify', ...process.argv.slice(2)],
  { stdio: 'inherit', env: process.env }
)
process.exit(result.status ?? 1)
