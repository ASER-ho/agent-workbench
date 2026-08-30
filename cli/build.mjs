// Build the standalone `aw` CLI bundle.
// Output: cli/bin/aw.js (self-contained CommonJS, only node: builtins + the
// never-executed `electron` guard). Run with any Node 20+; no --experimental-strip-types.
//
//   node cli/build.mjs
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))

await build({
  entryPoints: [join(here, '..', 'scripts', 'aw-cli.mts')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node20',
  // electron is only reached via a lazy require/import guarded by try/catch in
  // the engine (trusted-tool-resolver, verification-export-service). In the CLI
  // those paths never execute; keeping electron external avoids bundling it.
  external: ['electron'],
  outfile: join(here, 'bin', 'aw.js'),
  // The shebang comes from the entry file (scripts/aw-cli.mts); esbuild hoists
  // it to the top. No separate banner — adding one duplicated the shebang.
  logLevel: 'info'
})

console.log('bundled cli/bin/aw.js')
