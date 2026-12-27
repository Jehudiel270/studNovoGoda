import { z } from 'zod'
import { adminScopesSchema } from './admin-scopes.ts'

const siteAccessGrantSchema = z.object({
  siteId: z.string().uuid(),
  canEdit: z.boolean(),
  canPublish: z.boolean(),
  canManageMedia: z.boolean()
}).refine(access => access.canEdit || access.canPublish || access.canManageMedia, {
  message: 'Accordez au moins une permission pour chaque site conservé.'
})

export const creatorAccessUpdateSchema = z.object({
  canCreateSites: z.boolean().optional(),
  canCreatePermanentSites: z.boolean().optional(),
  adminScopes: adminScopesSchema.optional(),
  isActive: z.boolean().optional(),
  siteAccess: z.array(siteAccessGrantSchema).optional()
}).strict().superRefine((input, context) => {
  if (Object.values(input).every(value => value === undefined)) {
    context.addIssue({ code: 'custom', message: 'Aucun changement à enregistrer.' })
  }
  if (input.siteAccess) {
    const ids = input.siteAccess.map(access => access.siteId)
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: 'custom', message: 'Un site ne peut apparaître qu’une seule fois.' })
    }
  }
})
