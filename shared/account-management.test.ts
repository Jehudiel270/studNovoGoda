import assert from 'node:assert/strict'
import test from 'node:test'
import { accountBanRestriction, accountListQuerySchema } from './account-management.ts'

test('account list query validates searchable filters and bounded pagination', () => {
  assert.deepEqual(accountListQuerySchema.parse({ search: '  Camille ', role: 'admin', status: 'inactive', page: '2', pageSize: '25' }), {
    search: 'Camille',
    role: 'admin',
    status: 'inactive',
    page: 2,
    pageSize: 25
  })
  assert.equal(accountListQuerySchema.safeParse({ role: 'owner' }).success, false)
  assert.equal(accountListQuerySchema.safeParse({ page: '0' }).success, false)
  assert.equal(accountListQuerySchema.safeParse({ page: '1000001' }).success, false)
  assert.equal(accountListQuerySchema.safeParse({ pageSize: '101' }).success, false)
})

test('account bans cannot lock out the acting or last super-administrator', () => {
  assert.equal(accountBanRestriction(
    { id: 'admin-1', role: 'super_admin' },
    { id: 'admin-1', role: 'super_admin' },
    2
  ), 'self')
  assert.equal(accountBanRestriction(
    { id: 'admin-1', role: 'super_admin' },
    { id: 'admin-2', role: 'super_admin' },
    1
  ), 'last-super-admin')
})

test('delegated administrators cannot ban super-administrators', () => {
  assert.equal(accountBanRestriction(
    { id: 'admin-1', role: 'admin' },
    { id: 'admin-2', role: 'super_admin' },
    2
  ), 'super-admin-only')
  assert.equal(accountBanRestriction(
    { id: 'admin-1', role: 'super_admin' },
    { id: 'creator-1', role: 'creator' },
    1
  ), null)
  assert.equal(accountBanRestriction(
    { id: 'admin-1', role: 'super_admin' },
    { id: 'admin-2', role: 'super_admin' },
    2
  ), null)
})
