import { z } from 'zod'

export const inviteeNameSchema = z.string().trim().min(1).max(120)

export const invitationRequestSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('creator'),
    inviteeName: inviteeNameSchema,
    canCreateSites: z.literal(true)
  }),
  z.object({
    type: z.literal('collaborator'),
    inviteeName: inviteeNameSchema,
    siteId: z.string().uuid(),
    canEdit: z.boolean(),
    canPublish: z.boolean(),
    canManageMedia: z.boolean()
  }).refine(value => value.canEdit || value.canPublish || value.canManageMedia, {
    message: 'Accordez au moins une permission.'
  })
])

export type InvitationRequest = z.infer<typeof invitationRequestSchema>

export function invitationPermissions(input: InvitationRequest) {
  return input.type === 'creator'
    ? { canCreateSites: true }
    : {
        siteId: input.siteId,
        canEdit: input.canEdit,
        canPublish: input.canPublish,
        canManageMedia: input.canManageMedia
      }
}

export const storedInvitationPermissionsSchema = z.object({
  siteId: z.string().uuid().optional(),
  canCreateSites: z.boolean().default(false),
  canEdit: z.boolean().default(false),
  canPublish: z.boolean().default(false),
  canManageMedia: z.boolean().default(false)
}).superRefine((value, context) => {
  const hasSitePermission = value.canEdit || value.canPublish || value.canManageMedia
  if (value.canCreateSites && (value.siteId || hasSitePermission)) {
    context.addIssue({ code: 'custom', message: 'Une invitation créateur ne peut pas contenir de permissions de collaboration.' })
  } else if (!value.canCreateSites && (!value.siteId || !hasSitePermission)) {
    context.addIssue({ code: 'custom', message: 'Une invitation de collaboration doit cibler un site et une permission.' })
  }
})
