import assert from 'node:assert/strict'
import test from 'node:test'
import { canCreateGiftSite } from './site-creation.ts'

test('creator accounts can create sites without an admin scope', () => {
  assert.equal(canCreateGiftSite('creator', false), true)
})

test('admin accounts need the sites scope while super admins do not', () => {
  assert.equal(canCreateGiftSite('admin', false), false)
  assert.equal(canCreateGiftSite('admin', true), true)
  assert.equal(canCreateGiftSite('super_admin', false), true)
})

test('unknown roles cannot create sites', () => {
  assert.equal(canCreateGiftSite(undefined, true), false)
  assert.equal(canCreateGiftSite('visitor', true), false)
})
