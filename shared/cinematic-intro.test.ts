import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildCinematicBootScript,
  cloneCinematicIntroSettings,
  cinematicIntroStorageKey,
  defaultCinematicIntroSettings,
  isValidCinematicIntroAudioPath,
  sanitizeCinematicIntroSettings
} from './cinematic-intro.ts'

test('cinematic settings clamp durations and retain valid color and audio controls', () => {
  const settings = sanitizeCinematicIntroSettings({
    durations: { lettersMs: 9000, glitchMs: 1500 },
    effects: { rgbSplit: 35 },
    palette: { cyan: '#00ffaa' },
    audio: { preset: 'source', volume: 40 }
  })

  assert.equal(settings.durations.lettersMs, 2500)
  assert.equal(settings.durations.glitchMs, 1500)
  assert.equal(settings.effects.rgbSplit, 35)
  assert.equal(settings.palette.cyan, '#00ffaa')
  assert.equal(settings.audio.preset, 'source')
  assert.equal(settings.audio.volume, 40)
})

test('invalid custom audio falls back to the bundled local sound', () => {
  const settings = sanitizeCinematicIntroSettings({
    audio: { preset: 'custom', customSrc: 'https://example.com/intro.mp3' }
  })

  assert.equal(settings.audio.preset, 'short')
  assert.equal(settings.audio.customSrc, '')
  assert.equal(isValidCinematicIntroAudioPath('/audio/intro-glitch.mp3'), true)
  assert.equal(isValidCinematicIntroAudioPath('/audio/../private.mp3'), false)
})

test('cloned cinematic defaults are independent and do not mutate the source settings', () => {
  assert.equal(defaultCinematicIntroSettings.text, 'Un mot pour toi')
  const clone = cloneCinematicIntroSettings()
  clone.palette.cyan = '#112233'
  clone.durations.glitchMs = 2500

  assert.equal(defaultCinematicIntroSettings.palette.cyan, '#19e6ef')
  assert.equal(defaultCinematicIntroSettings.durations.glitchMs, 2000)
})

test('cinematic visit frequency keys are isolated per gift site while preserving the source default', () => {
  assert.equal(cinematicIntroStorageKey(2), 'carrelfolio:intro:r2')
  assert.equal(cinematicIntroStorageKey(2, 'site/one'), 'gift-site:site%2Fone:intro:r2')
  assert.notEqual(cinematicIntroStorageKey(2, 'site/one'), cinematicIntroStorageKey(2, 'site/two'))
})

test('cinematic boot script honors per-site visit frequency before hydration', () => {
  const sessionScript = buildCinematicBootScript({
    frequency: 'session',
    revision: 3,
    reducedMotion: 'skip'
  }, 'site/one')
  const firstVisitScript = buildCinematicBootScript({
    frequency: 'first-visit',
    revision: 3,
    reducedMotion: 'minimal'
  }, 'site/two')

  assert.match(sessionScript, /sessionStorage/)
  assert.match(sessionScript, /gift-site:site%2Fone:intro:r3/)
  assert.match(sessionScript, /prefers-reduced-motion/)
  assert.match(firstVisitScript, /localStorage/)
  assert.match(firstVisitScript, /gift-site:site%2Ftwo:intro:r3/)
})
