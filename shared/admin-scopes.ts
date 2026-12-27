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

export function canGrantAdminScopes(granted: unknown, requested: unknown): boolean {
  const available = new Set(normalizeAdminScopes(granted))
  return normalizeAdminScopes(requested).every(scope => available.has(scope))
}

export function canAccessAdminScope(role: string, scopes: unknown, scope: AdminScope): boolean {
  return role === 'super_admin' || (role === 'admin' && hasAdminScope(scopes, scope))
}

export function hasGlobalSitePermission(
  role: string,
  scopes: unknown,
  permission: 'canEdit' | 'canPublish' | 'canManageMedia' | 'canManageNewYear'
): boolean {
  if (role !== 'admin') return false
  if (hasAdminScope(scopes, 'sites')) return true
  if (permission === 'canManageMedia' && hasAdminScope(scopes, 'media')) return true
  return permission === 'canManageNewYear' && hasAdminScope(scopes, 'new-year')
}
