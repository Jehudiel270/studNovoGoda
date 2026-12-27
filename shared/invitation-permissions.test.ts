import assert from 'node:assert/strict'
import test from 'node:test'
import { invitationPermissions, invitationRequestSchema, storedInvitationPermissionsSchema } from './invitation-permissions.ts'

test('creator invitations grant independent site creation without a pre-existing site', () => {
  const parsed = invitationRequestSchema.safeParse({ type: 'creator', inviteeName: '  Camille  ', canCreateSites: true })
  assert.equal(parsed.success, true)
  if (parsed.success) {
    assert.equal(parsed.data.inviteeName, 'Camille')
    assert.deepEqual(invitationPermissions(parsed.data), { canCreateSites: true })
  }
})

test('invitation recipient name is required and bounded', () => {
  assert.equal(invitationRequestSchema.safeParse({ type: 'creator', inviteeName: ' ', canCreateSites: true }).success, false)
  assert.equal(invitationRequestSchema.safeParse({ type: 'creator', inviteeName: 'x'.repeat(121), canCreateSites: true }).success, false)
})

test('collaboration invitations still require a site and at least one scoped permission', () => {
  const valid = { type: 'collaborator', inviteeName: 'Nora', siteId: '4c4a8f4c-9bb4-4f58-b38d-8a77ba36e295', canEdit: true, canPublish: false, canManageMedia: false }
  assert.equal(invitationRequestSchema.safeParse(valid).success, true)
  assert.equal(invitationRequestSchema.safeParse({ ...valid, canEdit: false }).success, false)
  assert.equal(invitationRequestSchema.safeParse({ ...valid, siteId: undefined }).success, false)
  assert.deepEqual(invitationPermissions({ ...valid, type: 'collaborator' }), {
    siteId: valid.siteId,
    canEdit: true,
    canPublish: false,
    canManageMedia: false
  })
})

test('stored creator permissions and legacy site-scoped invitations remain distinguishable', () => {
  assert.equal(storedInvitationPermissionsSchema.safeParse({ canCreateSites: true }).success, true)
  assert.equal(storedInvitationPermissionsSchema.safeParse({
    siteId: '4c4a8f4c-9bb4-4f58-b38d-8a77ba36e295',
    canEdit: true,
    canPublish: false,
    canManageMedia: false
  }).success, true)
  assert.equal(storedInvitationPermissionsSchema.safeParse({ canCreateSites: true, siteId: '4c4a8f4c-9bb4-4f58-b38d-8a77ba36e295' }).success, false)
})

test('admin invitations accept selectable scopes or every scope', () => {
  const selected = { type: 'admin' as const, inviteeName: 'Jéhudiel', allScopes: false, adminScopes: ['overview', 'accounts'] as ('overview' | 'accounts')[] }
  assert.equal(invitationRequestSchema.safeParse(selected).success, true)
  assert.deepEqual(invitationPermissions({ ...selected, type: 'admin' }), { adminScopes: ['overview', 'accounts'] })

  const all = { type: 'admin', inviteeName: 'Jéhudiel', allScopes: true, adminScopes: [] }
  assert.equal(invitationRequestSchema.safeParse(all).success, true)
  assert.equal(storedInvitationPermissionsSchema.safeParse({ adminScopes: ['overview', 'accounts'] }).success, true)
  assert.equal(storedInvitationPermissionsSchema.safeParse({ adminScopes: [] }).success, false)
})
