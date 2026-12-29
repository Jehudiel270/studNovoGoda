import assert from 'node:assert/strict'
import test from 'node:test'
import { DEFAULT_GIFT_NAVIGATION_POSITION, normalizeGiftNavigationPosition } from './gift-navigation.ts'

test('gift navigation defaults to the Annif Réa floating bar and accepts the top option', () => {
  assert.equal(DEFAULT_GIFT_NAVIGATION_POSITION, 'bottom')
  assert.equal(normalizeGiftNavigationPosition('top'), 'top')
  assert.equal(normalizeGiftNavigationPosition('bottom'), 'bottom')
  assert.equal(normalizeGiftNavigationPosition(undefined), 'bottom')
})
