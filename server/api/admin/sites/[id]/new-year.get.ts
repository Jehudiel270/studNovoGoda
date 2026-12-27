import { normalizeNewYear } from '../../../../../shared/new-year'
import { requireSitePermission } from '../../../../utils/admin'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const id = z.string().uuid().parse(getRouterParam(event, 'id'))
  const { site } = await requireSitePermission(event, id, 'canManageNewYear')
  return normalizeNewYear(site.newYear)
})
