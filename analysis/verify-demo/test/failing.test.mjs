import test from 'node:test'
import assert from 'node:assert/strict'

test('this test is supposed to fail', () => {
  assert.equal(1, 2)
})
