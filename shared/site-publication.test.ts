import assert from 'node:assert/strict'
import test from 'node:test'
import { hasMemoriesMedia } from './site-publication.ts'

test('Souvenirs is complete when the site contains an image or video', () => {
  assert.equal(hasMemoriesMedia(['audio', 'image']), true)
  assert.equal(hasMemoriesMedia(['audio', 'video']), true)
})

test('Souvenirs remains incomplete without a photo or video', () => {
  assert.equal(hasMemoriesMedia([]), false)
  assert.equal(hasMemoriesMedia(['audio']), false)
})
