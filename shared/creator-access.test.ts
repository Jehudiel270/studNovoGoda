import assert from 'node:assert/strict'
import test from 'node:test'
import { creatorAccessUpdateSchema } from './creator-access.ts'

const siteId = '11111111-1111-4111-8111-111111111111'

test('creator access can be disabled and all site grants can be removed', () => {
  assert.equal(creatorAccessUpdateSchema.safeParse({ isActive: false, canCreateSites: false, siteAccess: [] }).success, true)
})

test('site grants require at least one permission and unique site ids', () => {
  const grant = { siteId, canEdit: true, canPublish: false, canManageMedia: false }
  assert.equal(creatorAccessUpdateSchema.safeParse({ siteAccess: [grant] }).success, true)
  assert.equal(creatorAccessUpdateSchema.safeParse({ siteAccess: [{ ...grant, canEdit: false }] }).success, false)
  assert.equal(creatorAccessUpdateSchema.safeParse({ siteAccess: [grant, grant] }).success, false)
})

test('empty and unknown creator access changes are rejected', () => {
  assert.equal(creatorAccessUpdateSchema.safeParse({}).success, false)
  assert.equal(creatorAccessUpdateSchema.safeParse({ role: 'super_admin' }).success, false)
})

test('administrator scope updates accept known scopes and reject unknown scopes', () => {
  assert.equal(creatorAccessUpdateSchema.safeParse({ adminScopes: ['overview', 'accounts'] }).success, true)
  assert.equal(creatorAccessUpdateSchema.safeParse({ adminScopes: ['super-admin'] }).success, false)
})
