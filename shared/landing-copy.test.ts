import assert from 'node:assert/strict'
import test from 'node:test'
import { getLandingCopy, landingCopyLocales } from './landing-copy.ts'

test('landing copy has complete, non-empty text for all supported locales', () => {
  for (const locale of landingCopyLocales) {
    const copy = getLandingCopy(locale)
    assert.deepEqual(Object.values(copy).filter(value => typeof value === 'string' && value.trim()).length, 11, locale)
  }
})

test('landing copy resolves regional language tags and falls back to French', () => {
  assert.equal(getLandingCopy('en-GB').title, getLandingCopy('en').title)
  assert.equal(getLandingCopy('unknown').title, getLandingCopy('fr').title)
})
