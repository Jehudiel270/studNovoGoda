import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeGiftSectionKind } from './gift-section-kind.ts'

test('the reply chapter stays an interactive reply section when a saved kind is legacy', () => {
  assert.equal(normalizeGiftSectionKind({ slug: 'reponse', kind: 'wishes' }), 'reply')
  assert.equal(normalizeGiftSectionKind({ slug: 'reponse', kind: 'reply' }), 'reply')
  assert.equal(normalizeGiftSectionKind({ slug: 'voeux', kind: 'wishes' }), 'wishes')
})
