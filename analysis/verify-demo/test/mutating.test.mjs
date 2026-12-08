import test from 'node:test'
import { writeFileSync } from 'node:fs'

test('this test mutates the workspace during verification', () => {
  // Writing a file changes the subject snapshot, which must fail-closed.
  writeFileSync(new URL('../mutated-by-test.txt', import.meta.url), 'tampered\n')
})
