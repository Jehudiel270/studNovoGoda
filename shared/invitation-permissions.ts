import { z } from 'zod'
import { adminScopesSchema } from './admin-scopes.ts'

export const inviteeNameSchema = z.string().trim().min(1).max(120)
const invitationIdentitySchema = {
  inviteeName: inviteeNameSchema,
  inviteeEmail: z.string().trim().email().max(320).transform(value => value.toLowerCase()),
  temporaryPassword: z.string().min(12).max(256)
}

export const invitationRequestSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('admin'),
    ...invitationIdentitySchema,
    adminScopes: adminScopesSchema,
    allScopes: z.boolean().optional()
  }).refine(value => value.allScopes || value.adminScopes.length > 0, {
    message: 'Accordez au moins un périmètre à ce compte administrateur.'
  }),
  z.object({
    type: z.literal('collaborator'),
    ...invitationIdentitySchema,
    siteId: z.string().uuid(),
    canEdit: z.boolean(),
    canPublish: z.boolean(),
    canManageMedia: z.boolean()
  }).refine(value => value.canEdit || value.canPublish || value.canManageMedia, {
    message: 'Accordez au moins une permission.'
  })
])

const invitationUpdateIdentitySchema = {
  inviteeName: inviteeNameSchema,
  inviteeEmail: z.string().trim().email().max(320).transform(value => value.toLowerCase()).optional(),
  temporaryPassword: z.string().min(12).max(256).optional()
}

export const invitationUpdateRequestSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('admin'),
    ...invitationUpdateIdentitySchema,
    adminScopes: adminScopesSchema,
    allScopes: z.boolean().optional()
  }).refine(value => value.allScopes || value.adminScopes.length > 0, {
    message: 'Accordez au moins un périmètre à ce compte administrateur.'
  }),
  z.object({
    type: z.literal('collaborator'),
    ...invitationUpdateIdentitySchema,
    siteId: z.string().uuid(),
    canEdit: z.boolean(),
    canPublish: z.boolean(),
    canManageMedia: z.boolean()
  }).refine(value => value.canEdit || value.canPublish || value.canManageMedia, {
    message: 'Accordez au moins une permission.'
  })
])

export type InvitationRequest = z.infer<typeof invitationRequestSchema>
export type InvitationType = InvitationRequest['type']
type InvitationPermissionInput =
  | { type: 'admin', adminScopes: z.infer<typeof adminScopesSchema>, allScopes?: boolean }
  | { type: 'collaborator', siteId: string, canEdit: boolean, canPublish: boolean, canManageMedia: boolean }

export function canManageInvitationType(type: InvitationType, canManageAccounts: boolean): boolean {
  return type === 'collaborator' || canManageAccounts
}

export function isCollaboratorInvitation(
  permissions: {
  adminScopes?: string[]
  canCreateSites: boolean
  siteId?: string
  }
): permissions is { adminScopes?: undefined, canCreateSites: false, siteId: string } {
  return permissions.adminScopes === undefined && !permissions.canCreateSites && Boolean(permissions.siteId)
}

export function invitationPermissions(input: InvitationPermissionInput) {
  if (input.type === 'admin') {
    return { adminScopes: input.allScopes ? ['overview', 'sites', 'accounts', 'replies', 'letters', 'new-year', 'security', 'media'] : input.adminScopes }
  }
  return {
    siteId: input.siteId,
    canEdit: input.canEdit,
    canPublish: input.canPublish,
    canManageMedia: input.canManageMedia
  }
}

export const storedInvitationPermissionsSchema = z.object({
  siteId: z.string().uuid().optional(),
  adminScopes: z.array(z.string()).optional(),
  canCreateSites: z.boolean().default(false),
  canEdit: z.boolean().default(false),
  canPublish: z.boolean().default(false),
  canManageMedia: z.boolean().default(false)
}).superRefine((value, context) => {
  if (value.adminScopes !== undefined) {
    const parsed = adminScopesSchema.safeParse(value.adminScopes)
    if (!parsed.success || parsed.data.length === 0) {
      context.addIssue({ code: 'custom', message: 'Une invitation administrateur doit contenir au moins un périmètre.' })
    }
    return
  }
  const hasSitePermission = value.canEdit || value.canPublish || value.canManageMedia
  if (value.canCreateSites && (value.siteId || hasSitePermission)) {
    context.addIssue({ code: 'custom', message: 'Une invitation créateur ne peut pas contenir de permissions de collaboration.' })
  } else if (!value.canCreateSites && (!value.siteId || !hasSitePermission)) {
    context.addIssue({ code: 'custom', message: 'Une invitation de collaboration doit cibler un site et une permission.' })
  }
})
