import { createHash } from 'node:crypto'
import { eq, lte, sql } from 'drizzle-orm'
import { rateLimitEntries } from '../database/schema'
import { getDatabase } from './database'

function getLimitKey(scope: string, subject: string) {
  return createHash('sha256').update(`${scope}:${subject}`).digest('hex')
}

export async function consumeRateLimit(scope: string, subject: string, maximum: number, windowMs: number) {
  const db = getDatabase()
  const now = new Date()
  const nowIso = now.toISOString()
  const resetAtIso = new Date(now.getTime() + windowMs).toISOString()
  const key = getLimitKey(scope, subject)

  await db.delete(rateLimitEntries).where(lte(rateLimitEntries.resetAt, now))

  const [entry] = await db
    .insert(rateLimitEntries)
    .values({
      key,
      count: 1,
      resetAt: new Date(now.getTime() + windowMs),
      updatedAt: now
    })
    .onConflictDoUpdate({
      target: rateLimitEntries.key,
      set: {
        count: sql`CASE WHEN ${rateLimitEntries.resetAt} <= ${nowIso}::timestamptz THEN 1 ELSE LEAST(${rateLimitEntries.count} + 1, ${maximum + 1}) END`,
        resetAt: sql`CASE WHEN ${rateLimitEntries.resetAt} <= ${nowIso}::timestamptz THEN ${resetAtIso}::timestamptz ELSE ${rateLimitEntries.resetAt} END`,
        updatedAt: now
      }
    })
    .returning({ count: rateLimitEntries.count })

  return Boolean(entry && entry.count <= maximum)
}

export async function clearRateLimit(scope: string, subject: string) {
  await getDatabase()
    .delete(rateLimitEntries)
    .where(eq(rateLimitEntries.key, getLimitKey(scope, subject)))
}
