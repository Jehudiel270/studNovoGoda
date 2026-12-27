import { sql } from 'drizzle-orm'
import { boolean, check, index, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, text, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core'

export const adminRole = pgEnum('admin_role', ['super_admin', 'admin', 'creator'])
export const siteStatus = pgEnum('gift_site_status', ['draft', 'published', 'suspended'])
export const recipientGender = pgEnum('recipient_gender', ['female', 'male', 'nonbinary', 'unspecified'])
export const mediaKind = pgEnum('media_kind', ['image', 'audio', 'video'])
export const replyStatus = pgEnum('reply_status', ['pending', 'approved', 'hidden'])

export const adminUsers = pgTable('admin_users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 320 }).notNull().unique(),
  displayName: varchar('display_name', { length: 120 }).notNull(),
  passwordHash: text('password_hash').notNull(),
  letterMeanings: jsonb('letter_meanings').$type<Record<string, string>>().notNull().default({}),
  totpSecret: text('totp_secret'),
  totpPending: text('totp_pending'),
  totpPendingExpiresAt: timestamp('totp_pending_expires_at', { withTimezone: true }),
  totpStep: integer('totp_step').notNull().default(0),
  totpRecovery: jsonb('totp_recovery').$type<string[]>().notNull().default([]),
  adminScopes: jsonb('admin_scopes').$type<string[]>().notNull().default([]),
  canCreateSites: boolean('can_create_sites').notNull().default(true),
  canCreatePermanentSites: boolean('can_create_permanent_sites').notNull().default(false),
  role: adminRole('role').notNull().default('creator'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

export const sites = pgTable('gift_sites', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: varchar('code', { length: 32 }).notNull().unique(),
  ownerId: uuid('owner_id').notNull().references(() => adminUsers.id, { onDelete: 'restrict' }),
  recipientName: varchar('recipient_name', { length: 120 }).notNull(),
  displayName: varchar('display_name', { length: 160 }).notNull(),
  recipientGender: recipientGender('recipient_gender').notNull().default('unspecified'),
  relationship: varchar('relationship', { length: 40 }).notNull(),
  language: varchar('language', { length: 12 }).notNull().default('fr'),
  tone: varchar('tone', { length: 40 }).notNull().default('warm'),
  formality: varchar('formality', { length: 24 }).notNull().default('informal'),
  timezone: varchar('timezone', { length: 64 }).notNull().default('Europe/Paris'),
  theme: varchar('theme', { length: 48 }).notNull().default('midnight-blue'),
  typography: varchar('typography', { length: 64 }).notNull().default('dm-serif-dm-sans'),
  introAnimation: varchar('intro_animation', { length: 32 }).notNull().default('cinematic-seal'),
  newYear: jsonb('new_year').$type<Record<string, unknown>>(),
  passwordHash: text('password_hash'),
  status: siteStatus('status').notNull().default('draft'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  retentionExpiresAt: timestamp('retention_expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, table => [
  check('gift_sites_code_format', sql`${table.code} ~ '^[a-z0-9-]{6,32}$'`),
  check('gift_sites_language_nonempty', sql`length(${table.language}) > 0`),
  check('gift_sites_intro_animation_check', sql`${table.introAnimation} IN ('cinematic-seal', 'fireworks', 'stardust', 'soft-focus', 'snowfall', 'crt-reveal', 'paper-unfold', 'aurora-wave', 'petal-bloom', 'heart-orbit', 'none')`),
  index('gift_sites_retention_expires_at_idx').on(table.retentionExpiresAt)
])

export const siteCreatorAccess = pgTable('site_creator_access', {
  siteId: uuid('site_id').notNull().references(() => sites.id, { onDelete: 'cascade' }),
  creatorId: uuid('creator_id').notNull().references(() => adminUsers.id, { onDelete: 'cascade' }),
  canEdit: boolean('can_edit').notNull().default(false),
  canPublish: boolean('can_publish').notNull().default(false),
  canManageMedia: boolean('can_manage_media').notNull().default(false),
  grantedAt: timestamp('granted_at', { withTimezone: true }).notNull().defaultNow()
}, table => [
  primaryKey({ columns: [table.siteId, table.creatorId] })
])

export const invitations = pgTable('admin_invitations', {
  id: uuid('id').defaultRandom().primaryKey(),
  tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
  role: adminRole('role').notNull().default('creator'),
  permissions: jsonb('permissions').$type<Record<string, unknown>>().notNull().default({}),
  inviteeName: varchar('invitee_name', { length: 120 }),
  inviteeEmail: varchar('invitee_email', { length: 320 }),
  temporaryPasswordHash: text('temporary_password_hash'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  acceptedBy: uuid('accepted_by').references(() => adminUsers.id, { onDelete: 'set null' }),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  createdBy: uuid('created_by').notNull().references(() => adminUsers.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

export const studioSettings = pgTable('studio_settings', {
  key: varchar('key', { length: 64 }).primaryKey(),
  value: jsonb('value').$type<boolean>().notNull(),
  updatedBy: uuid('updated_by').notNull().references(() => adminUsers.id, { onDelete: 'restrict' }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

export const siteSections = pgTable('gift_site_sections', {
  id: uuid('id').defaultRandom().primaryKey(),
  siteId: uuid('site_id').notNull().references(() => sites.id, { onDelete: 'cascade' }),
  slug: varchar('slug', { length: 48 }).notNull(),
  kind: varchar('kind', { length: 48 }).notNull(),
  title: varchar('title', { length: 160 }).notNull(),
  position: integer('position').notNull().default(0),
  enabled: boolean('enabled').notNull().default(true),
  content: jsonb('content').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, table => [
  unique('gift_site_sections_site_slug_unique').on(table.siteId, table.slug)
])

export const siteMedia = pgTable('gift_site_media', {
  id: uuid('id').defaultRandom().primaryKey(),
  siteId: uuid('site_id').notNull().references(() => sites.id, { onDelete: 'cascade' }),
  uploadedBy: uuid('uploaded_by').notNull().references(() => adminUsers.id, { onDelete: 'restrict' }),
  kind: mediaKind('kind').notNull(),
  cloudinaryAssetId: varchar('cloudinary_asset_id', { length: 128 }).notNull().unique(),
  publicId: varchar('public_id', { length: 512 }).notNull().unique(),
  secureUrl: text('secure_url').notNull(),
  resourceType: varchar('resource_type', { length: 16 }).notNull(),
  format: varchar('format', { length: 20 }).notNull(),
  bytes: integer('bytes').notNull(),
  durationSeconds: numeric('duration_seconds', { precision: 9, scale: 3 }),
  width: integer('width'),
  height: integer('height'),
  altText: varchar('alt_text', { length: 300 }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, table => [
  check('gift_site_media_bytes_positive', sql`${table.bytes} > 0`),
  check('gift_site_media_resource_type', sql`${table.resourceType} IN ('image', 'video')`)
])

export const siteMusic = pgTable('gift_site_music', {
  siteId: uuid('site_id').primaryKey().references(() => sites.id, { onDelete: 'cascade' }),
  mediaId: uuid('media_id').notNull().unique().references(() => siteMedia.id, { onDelete: 'restrict' }),
  enabled: boolean('enabled').notNull().default(true),
  volume: numeric('volume', { precision: 3, scale: 2 }).notNull().default('0.6'),
  startOnOpen: boolean('start_on_open').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, table => [
  check('gift_site_music_volume_range', sql`${table.volume} >= 0 AND ${table.volume} <= 1`)
])

export const siteReplies = pgTable('gift_site_replies', {
  id: uuid('id').defaultRandom().primaryKey(),
  siteId: uuid('site_id').notNull().references(() => sites.id, { onDelete: 'cascade' }),
  senderName: varchar('sender_name', { length: 120 }).notNull(),
  message: varchar('message', { length: 1200 }).notNull(),
  status: replyStatus('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  moderatedAt: timestamp('moderated_at', { withTimezone: true })
})

export const privacyRequests = pgTable('privacy_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 320 }).notNull(),
  requestType: varchar('request_type', { length: 24 }).$type<'account' | 'site' | 'content'>().notNull(),
  siteCode: varchar('site_code', { length: 32 }),
  details: varchar('details', { length: 1200 }),
  status: varchar('status', { length: 16 }).$type<'pending' | 'processing' | 'completed'>().notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  resolvedAt: timestamp('resolved_at', { withTimezone: true })
}, table => [
  check('privacy_requests_type_check', sql`${table.requestType} IN ('account', 'site', 'content')`),
  check('privacy_requests_status_check', sql`${table.status} IN ('pending', 'processing', 'completed')`)
])

export const siteVisits = pgTable('gift_site_visits', {
  id: uuid('id').defaultRandom().primaryKey(),
  siteId: uuid('site_id').notNull().references(() => sites.id, { onDelete: 'cascade' }),
  sectionSlug: varchar('section_slug', { length: 48 }),
  visitedAt: timestamp('visited_at', { withTimezone: true }).notNull().defaultNow()
})

export const rateLimitEntries = pgTable('studio_rate_limits', {
  key: varchar('key', { length: 64 }).primaryKey(),
  count: integer('count').notNull(),
  resetAt: timestamp('reset_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, table => [
  check('studio_rate_limits_count_positive', sql`${table.count} > 0`)
])

export const newYearNotes = pgTable('new_year_notes', {
  id: uuid('id').defaultRandom().primaryKey(),
  siteId: uuid('site_id').notNull().references(() => sites.id, { onDelete: 'cascade' }),
  author: varchar('author', { length: 60 }).notNull(),
  message: varchar('message', { length: 400 }).notNull(),
  approved: boolean('approved').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})
