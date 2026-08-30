// Rewrite desktop @shared/@utils/@engine alias imports back to relative paths.
// Reason: unit tests run under `node --experimental-strip-types`, which does NOT
// resolve TS path aliases — only relative paths. The desktop code moved to
// desktop/ and shared/src live at src/{shared,utils,engine}, so each desktop file
// needs a relative path whose depth matches its location.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DESKTOP = join(ROOT, 'desktop')
const TARGETS = {
  '@shared': 'src/shared',
  '@utils': 'src/utils',
  '@engine': 'src/engine'
}

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const st = statSync(p)
    if (st.isDirectory()) walk(p, acc)
    else if (/\.(ts|tsx)$/.test(name)) acc.push(p)
  }
  return acc
}

let changed = 0
for (const file of walk(DESKTOP)) {
  const src = readFileSync(file, 'utf8')
  let out = src
  for (const [alias, target] of Object.entries(TARGETS)) {
    const rel = relative(dirname(file), join(ROOT, target)).split(sep).join('/')
    const pattern = new RegExp(`from '${alias}/`, 'g')
    if (pattern.test(out)) {
      out = out.replace(pattern, `from '${rel}/`)
      changed++
    }
  }
  if (out !== src) writeFileSync(file, out, 'utf8')
}
console.log(`rewrote ${changed} alias references across desktop/`)
