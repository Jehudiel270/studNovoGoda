import assert from 'node:assert/strict'
import test from 'node:test'
import { isValidSiteCode } from './site-code.ts'

test('site link codes accept 6 to 32 lowercase letters, digits, and hyphens', () => {
  assert.equal(isValidSiteCode('site-7'), true)
  assert.equal(isValidSiteCode('a'.repeat(32)), true)
  assert.equal(isValidSiteCode('Abc-123'), false)
  assert.equal(isValidSiteCode('-site-7'), false)
  assert.equal(isValidSiteCode('short'), false)
  assert.equal(isValidSiteCode('a'.repeat(33)), false)
  assert.equal(isValidSiteCode('mon site'), false)
})
