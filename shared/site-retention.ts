export const SITE_RETENTION_DAYS = 30
export const SITE_RETENTION_DAY_MS = 24 * 60 * 60 * 1000
export const SITE_RETENTION_REMINDER_DAYS = 7

export function shouldKeepSiteForever(role: 'super_admin' | 'admin' | 'creator', requested: boolean): boolean {
  return role === 'super_admin' || requested
}

export function createSiteRetentionExpiry(createdAt: Date, keepForever: boolean): Date | null {
  return keepForever
    ? null
    : new Date(createdAt.getTime() + SITE_RETENTION_DAYS * SITE_RETENTION_DAY_MS)
}

export function extendSiteRetentionExpiry(expiresAt: Date): Date {
  return new Date(expiresAt.getTime() + SITE_RETENTION_DAYS * SITE_RETENTION_DAY_MS)
}

export function isSiteRetentionExpired(expiresAt: Date | null, now = new Date()): boolean {
  return expiresAt !== null && expiresAt.getTime() <= now.getTime()
}

export function siteRetentionDaysRemaining(expiresAt: Date | null, now = new Date()): number | null {
  return expiresAt === null
    ? null
    : Math.ceil((expiresAt.getTime() - now.getTime()) / SITE_RETENTION_DAY_MS)
}
