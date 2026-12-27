import assert from 'node:assert/strict'
import test from 'node:test'
import { GIFT_THEME_CHOICES } from './gift-themes.ts'
import { getPublicIllustrationForSection, getPublicIllustrationForTheme, PUBLIC_ILLUSTRATIONS } from './public-illustrations.ts'

test('each public illustration pairs a distinct pixel-art image with a 3D model', () => {
  assert.equal(PUBLIC_ILLUSTRATIONS.length, 25)
  assert.equal(new Set(PUBLIC_ILLUSTRATIONS.map(illustration => illustration.id)).size, 25)
  assert.equal(new Set(PUBLIC_ILLUSTRATIONS.map(illustration => illustration.model)).size, 25)
})

test('every public site theme receives a matching illustration pair', () => {
  for (const theme of GIFT_THEME_CHOICES) {
    const illustration = getPublicIllustrationForTheme(theme.value)
    assert.ok(PUBLIC_ILLUSTRATIONS.includes(illustration))
  }
  assert.equal(getPublicIllustrationForTheme('unknown-theme').id, 'envelope')
})

test('public chapters receive contextual 2D/3D artwork', () => {
  assert.equal(getPublicIllustrationForSection('gallery').id, 'camera')
  assert.equal(getPublicIllustrationForSection('voyage').id, 'sailboat')
  assert.equal(getPublicIllustrationForSection('games').id, 'puzzle')
  assert.equal(getPublicIllustrationForSection('unknown').id, 'wishing-star')
})
