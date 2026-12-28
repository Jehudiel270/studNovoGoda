import assert from 'node:assert/strict'
import test from 'node:test'
import { canManageInvitationType, invitationPermissions, invitationRequestSchema, invitationUpdateRequestSchema, isCollaboratorInvitation, storedInvitationPermissionsSchema } from './invitation-permissions.ts'

const identity = { inviteeName: 'Camille', inviteeEmail: 'camille@example.test', temporaryPassword: 'temporary-credential-12' }

test('new creator invitations are disabled while legacy stored permissions remain readable', () => {
  assert.equal(invitationRequestSchema.safeParse({ type: 'creator', ...identity, canCreateSites: true }).success, false)
  assert.equal(invitationUpdateRequestSchema.safeParse({ type: 'creator', ...identity, canCreateSites: true }).success, false)
  assert.equal(storedInvitationPermissionsSchema.safeParse({ canCreateSites: true }).success, true)
})

test('invitation recipient name is required and bounded', () => {
  const collaboration = { type: 'collaborator', ...identity, siteId: '4c4a8f4c-9bb4-4f58-b38d-8a77ba36e295', canEdit: true, canPublish: false, canManageMedia: false }
  assert.equal(invitationRequestSchema.safeParse({ ...collaboration, inviteeName: ' ' }).success, false)
  assert.equal(invitationRequestSchema.safeParse({ ...collaboration, inviteeName: 'x'.repeat(121) }).success, false)
  assert.equal(invitationRequestSchema.safeParse({ ...collaboration, inviteeEmail: 'not-an-email' }).success, false)
})

test('collaboration invitations still require a site and at least one scoped permission', () => {
  const valid = { type: 'collaborator', ...identity, inviteeName: 'Nora', siteId: '4c4a8f4c-9bb4-4f58-b38d-8a77ba36e295', canEdit: true, canPublish: false, canManageMedia: false }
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
  const selected = { type: 'admin' as const, ...identity, inviteeName: 'Jéhudiel', allScopes: false, adminScopes: ['overview', 'accounts'] as ('overview' | 'accounts')[] }
  assert.equal(invitationRequestSchema.safeParse(selected).success, true)
  assert.deepEqual(invitationPermissions({ ...selected, type: 'admin' }), { adminScopes: ['overview', 'accounts'] })

  const all = { type: 'admin', ...identity, inviteeName: 'Jéhudiel', allScopes: true, adminScopes: [] }
  assert.equal(invitationRequestSchema.safeParse(all).success, true)
  assert.equal(storedInvitationPermissionsSchema.safeParse({ adminScopes: ['overview', 'accounts'] }).success, true)
  assert.equal(storedInvitationPermissionsSchema.safeParse({ adminScopes: [] }).success, false)
})

test('only account managers can manage non-collaborator invitations', () => {
  assert.equal(canManageInvitationType('collaborator', false), true)
  assert.equal(canManageInvitationType('admin', false), false)
  assert.equal(canManageInvitationType('admin', true), true)
})

test('site collaborators cannot manage invitations for account or site-creation access', () => {
  assert.equal(isCollaboratorInvitation({ siteId: 'site-id', canCreateSites: false }), true)
  assert.equal(isCollaboratorInvitation({ siteId: 'site-id', canCreateSites: true }), false)
  assert.equal(isCollaboratorInvitation({ adminScopes: ['accounts'], canCreateSites: false }), false)
})
