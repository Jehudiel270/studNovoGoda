import assert from 'node:assert/strict'
import test from 'node:test'
import { defaultCinematicIntroSettings, isValidCinematicIntroAudioPath } from './cinematic-intro.ts'
import { DEFAULT_GIFT_DESIGN_SETTINGS, normalizeGiftDesignSettings } from './gift-design.ts'

test('gift design settings preserve valid custom colors and bounded controls', () => {
  const settings = normalizeGiftDesignSettings({
    palette: 'custom',
    primaryColor: '#aabbcc',
    secondaryColor: '#ddeeff',
    backgroundColor: '#112233',
    duration: 2400,
    intensity: 38,
    particleCount: 96,
    decorations: false
  })

  assert.equal(settings.palette, 'custom')
  assert.equal(settings.primaryColor, '#aabbcc')
  assert.equal(settings.secondaryColor, '#ddeeff')
  assert.equal(settings.backgroundColor, '#112233')
  assert.equal(settings.duration, 2400)
  assert.equal(settings.decorations, false)
  assert.deepEqual(settings.sceneSettings['cinematic-seal'], { sealScale: 100, revealDistance: 24 })
})

test('gift CRT defaults use the recipient name instead of a hard-coded portfolio identity', () => {
  assert.equal(normalizeGiftDesignSettings(undefined).cinematicIntro.text, '')
  assert.equal(normalizeGiftDesignSettings({ cinematicIntro: { effects: { glitch: 30 } } }).cinematicIntro.text, '')
})

test('gift design defaults use a blue and white glow palette without gold', () => {
  assert.equal(DEFAULT_GIFT_DESIGN_SETTINGS.palette, 'ocean')
  assert.equal(DEFAULT_GIFT_DESIGN_SETTINGS.primaryColor, '#0066ff')
  assert.equal(DEFAULT_GIFT_DESIGN_SETTINGS.secondaryColor, '#ffffff')
  assert.equal(DEFAULT_GIFT_DESIGN_SETTINGS.backgroundColor, '#050b18')
  assert.doesNotMatch(JSON.stringify(DEFAULT_GIFT_DESIGN_SETTINGS), /e6c98d|d7b778/)
})

test('scene-specific values are normalized independently and clamped to their own ranges', () => {
  const settings = normalizeGiftDesignSettings({
    sceneSettings: {
      snowfall: { snowCount: 90, windDirection: -55 },
      'heart-orbit': { orbitRadius: -4 }
    }
  })

  assert.deepEqual(settings.sceneSettings.snowfall, { snowCount: 64, windDirection: -55 })
  assert.deepEqual(settings.sceneSettings['heart-orbit'], { orbitCount: 6, orbitRadius: 40 })
  assert.deepEqual(settings.sceneSettings.fireworks, { burstCount: 3, sparkSpread: 100 })
})

test('gift design settings reject unsafe colors and out-of-range animation values', () => {
  const settings = normalizeGiftDesignSettings({
    palette: 'custom',
    primaryColor: 'red; background:url(https://invalid)',
    secondaryColor: '#ddeeff',
    backgroundColor: '#112233',
    duration: 9000,
    intensity: 38,
    particleCount: 96,
    decorations: true
  })

  assert.deepEqual(settings, DEFAULT_GIFT_DESIGN_SETTINGS)
})

test('Carrelfolio CRT settings retain independent effects, timing, palette, and audio choices', () => {
  const settings = normalizeGiftDesignSettings({
    cinematicIntro: {
      effects: { glitch: 35, rgbSplit: 20 },
      durations: { lettersMs: 1250, outroMs: 400 },
      palette: { cyan: '#00ffaa' },
      audio: { preset: 'source', volume: 40 }
    }
  })

  assert.equal(settings.cinematicIntro.effects.glitch, 35)
  assert.equal(settings.cinematicIntro.effects.rgbSplit, 20)
  assert.equal(settings.cinematicIntro.effects.scanlines, defaultCinematicIntroSettings.effects.scanlines)
  assert.equal(settings.cinematicIntro.durations.lettersMs, 1250)
  assert.equal(settings.cinematicIntro.durations.glitchMs, defaultCinematicIntroSettings.durations.glitchMs)
  assert.equal(settings.cinematicIntro.durations.outroMs, 400)
  assert.equal(settings.cinematicIntro.palette.cyan, '#00ffaa')
  assert.equal(settings.cinematicIntro.palette.violet, defaultCinematicIntroSettings.palette.violet)
  assert.equal(settings.cinematicIntro.audio.preset, 'source')
  assert.equal(settings.cinematicIntro.audio.volume, 40)
})

test('custom CRT audio is limited to safe local public audio paths', () => {
  assert.equal(isValidCinematicIntroAudioPath('/audio/intro-glitch.mp3'), true)
  assert.equal(isValidCinematicIntroAudioPath('/audio/../private.mp3'), false)
  assert.equal(isValidCinematicIntroAudioPath('https://example.com/intro.mp3'), false)
})
