import assert from 'node:assert/strict'
import test from 'node:test'
import { canGrantAdminScopes, hasGlobalSitePermission } from './admin-scopes.ts'

test('administrators can grant only scopes they already hold', () => {
  assert.equal(canGrantAdminScopes(['sites', 'media'], ['sites']), true)
  assert.equal(canGrantAdminScopes(['sites'], ['sites', 'accounts']), false)
})

test('site scopes grant only the matching global site permissions', () => {
  assert.equal(hasGlobalSitePermission('admin', ['sites'], 'canEdit'), true)
  assert.equal(hasGlobalSitePermission('admin', ['media'], 'canManageMedia'), true)
  assert.equal(hasGlobalSitePermission('admin', ['new-year'], 'canManageNewYear'), true)
  assert.equal(hasGlobalSitePermission('admin', ['media'], 'canPublish'), false)
  assert.equal(hasGlobalSitePermission('creator', ['sites'], 'canEdit'), false)
})
