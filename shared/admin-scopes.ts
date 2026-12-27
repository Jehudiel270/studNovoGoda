import { z } from 'zod'

export const ADMIN_SCOPES = [
  'overview',
  'sites',
  'accounts',
  'replies',
  'letters',
  'new-year',
  'security',
  'media',
] as const

export type AdminScope = (typeof ADMIN_SCOPES)[number]

export const adminScopesSchema = z.array(z.enum(ADMIN_SCOPES)).max(ADMIN_SCOPES.length)

export function normalizeAdminScopes(value: unknown): AdminScope[] {
  const parsed = adminScopesSchema.safeParse(value)
  return parsed.success ? [...new Set(parsed.data)] : []
}

export function hasAdminScope(scopes: unknown, scope: AdminScope): boolean {
  return normalizeAdminScopes(scopes).includes(scope)
}
