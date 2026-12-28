import { z } from 'zod'

export const accountListQuerySchema = z.object({
  search: z.string().trim().max(100).default(''),
  role: z.enum(['all', 'super_admin', 'admin', 'creator']).default('all'),
  status: z.enum(['all', 'active', 'inactive']).default('all'),
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20)
}).strict()

export type AccountBanRestriction = 'self' | 'super-admin-only' | 'last-super-admin'

export function accountBanRestriction(
  actor: { id: string, role: string },
  target: { id: string, role: string },
  activeSuperAdminCount: number
): AccountBanRestriction | null {
  if (actor.id === target.id) return 'self'
  if (target.role === 'super_admin' && actor.role !== 'super_admin') return 'super-admin-only'
  if (target.role === 'super_admin' && activeSuperAdminCount <= 1) return 'last-super-admin'
  return null
}
