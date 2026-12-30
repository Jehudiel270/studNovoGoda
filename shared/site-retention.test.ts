import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createSiteRetentionExpiry,
  extendSiteRetentionExpiry,
  isSiteRetentionExpired,
  shouldKeepSiteForever,
  siteRetentionDaysRemaining,
  SITE_RETENTION_DAY_MS
} from './site-retention.ts'

test('new sites expire after 30 days unless created with lifetime retention', () => {
  const createdAt = new Date('2027-01-01T00:00:00.000Z')
  assert.equal(createSiteRetentionExpiry(createdAt, true), null)
  assert.equal(createSiteRetentionExpiry(createdAt, false)?.toISOString(), '2027-01-31T00:00:00.000Z')
})

test('super-admin sites always use lifetime retention while other roles need an explicit choice', () => {
  assert.equal(shouldKeepSiteForever('super_admin', false), true)
  assert.equal(shouldKeepSiteForever('admin', false), false)
  assert.equal(shouldKeepSiteForever('creator', true), true)
})

test('retention extension adds 30 days to the current expiration date', () => {
  const expiresAt = new Date('2027-01-31T00:00:00.000Z')
  assert.equal(extendSiteRetentionExpiry(expiresAt).toISOString(), '2027-03-02T00:00:00.000Z')
})

test('retention boundaries identify reminders and expiration precisely', () => {
  const now = new Date('2027-01-01T00:00:00.000Z')
  assert.equal(siteRetentionDaysRemaining(new Date(now.getTime() + 7 * SITE_RETENTION_DAY_MS), now), 7)
  assert.equal(siteRetentionDaysRemaining(new Date(now.getTime() + 60_000), now), 1)
  assert.equal(isSiteRetentionExpired(new Date(now.getTime()), now), true)
  assert.equal(isSiteRetentionExpired(null, now), false)
})
