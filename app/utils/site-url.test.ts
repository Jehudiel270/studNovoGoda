import assert from 'node:assert/strict'
import test from 'node:test'
import { publicSitePath, publicSiteUrl } from './site-url.ts'

test('public site links use a relative path that works on the current domain', () => {
  assert.equal(publicSitePath('mon-site-123'), '/v/mon-site-123')
  assert.equal(publicSiteUrl('mon-site-123', 'https://studnovogoda.vercel.app'), 'https://studnovogoda.vercel.app/v/mon-site-123')
})

test('public site links encode route values without changing the origin', () => {
  assert.equal(publicSitePath('site avec espace'), '/v/site%20avec%20espace')
  assert.equal(publicSiteUrl('site avec espace', 'http://localhost:4173'), 'http://localhost:4173/v/site%20avec%20espace')
})
