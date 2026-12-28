import assert from 'node:assert/strict'
import test from 'node:test'
import { canAccessAdminScope, canGrantAdminScopes, hasGlobalSitePermission } from './admin-scopes.ts'

test('a scoped administrator can grant only scopes they already hold', () => {
  assert.equal(canGrantAdminScopes(['overview', 'accounts'], ['accounts']), true)
  assert.equal(canGrantAdminScopes(['overview', 'accounts'], ['accounts', 'sites']), false)
  assert.equal(canGrantAdminScopes(['overview'], ['overview', 'accounts', 'sites']), false)
})

test('only administrators and super-administrators can use global admin scopes', () => {
  assert.equal(canAccessAdminScope('super_admin', [], 'letters'), true)
  assert.equal(canAccessAdminScope('admin', ['letters'], 'letters'), true)
  assert.equal(canAccessAdminScope('admin', ['accounts'], 'accounts'), true)
  assert.equal(canAccessAdminScope('creator', ['letters'], 'letters'), false)
  assert.equal(canAccessAdminScope('admin', ['media'], 'letters'), false)
})

test('global site scopes grant only their intended area', () => {
  assert.equal(hasGlobalSitePermission('admin', ['media'], 'canManageMedia'), true)
  assert.equal(hasGlobalSitePermission('admin', ['media'], 'canEdit'), false)
  assert.equal(hasGlobalSitePermission('admin', ['new-year'], 'canManageNewYear'), true)
  assert.equal(hasGlobalSitePermission('admin', ['new-year'], 'canPublish'), false)
  assert.equal(hasGlobalSitePermission('creator', ['sites'], 'canEdit'), false)
})
