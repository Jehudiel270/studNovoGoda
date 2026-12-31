import assert from 'node:assert/strict'
import test from 'node:test'
import { isSystemManagedSection } from './site-publish-validation.ts'

test('system-managed memories does not require manually entered chapter text', () => {
  assert.equal(isSystemManagedSection('memories'), true)
  assert.equal(isSystemManagedSection('letter'), false)
})
