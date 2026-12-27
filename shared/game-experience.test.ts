import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_GIFT_GAME_SETTINGS,
  GIFT_GAME_IDS,
  giftGameSettingsSchema,
  normalizeGiftGameSettings
} from './game-experience.ts'

test('game settings accept the full Réa catalogue and default a missing selection', () => {
  const fullCatalog = giftGameSettingsSchema.parse({ enabledGames: GIFT_GAME_IDS })
  const defaults = giftGameSettingsSchema.parse({})
  const missingLegacySettings = normalizeGiftGameSettings(undefined)

  assert.equal(fullCatalog.enabledGames.length, 45)
  assert.equal(DEFAULT_GIFT_GAME_SETTINGS.enabledGames.length, 45)
  assert.deepEqual(defaults.enabledGames, GIFT_GAME_IDS)
  assert.deepEqual(missingLegacySettings.enabledGames, [
    'constellation-studio',
    'memory-cadeaux',
    'taquin-illustre',
    'mots-meles'
  ])
  assert.deepEqual(Object.keys(defaults.activitySettings).sort(), [
    'allume-gateau',
    'bougies-binaires',
    'casse-coffre',
    'memory-cadeaux',
    'mots-meles',
    'plus-ou-moins',
    'pop-ballons',
    'sudoku-couleurs',
    'taquin-illustre',
    'tri-couleurs'
  ])
})

test('legacy game selections normalize to the matching Réa games', () => {
  const settings = normalizeGiftGameSettings({
    enabledGames: ['constellation', 'memory', 'sliding-puzzle', 'word-search'],
    memoryPairs: 8,
    puzzleSide: 4,
    wordSearchSize: 12,
    wordSearchDifficulty: 'all-directions'
  })

  assert.deepEqual(settings.enabledGames, [
    'constellation-studio',
    'memory-cadeaux',
    'taquin-illustre',
    'mots-meles'
  ])
  assert.equal(settings.memoryPairs, 8)
  assert.equal(settings.puzzleSide, 4)
  assert.equal(settings.wordSearchSize, 12)
  assert.equal(settings.wordSearchDifficulty, 'all-directions')
})

test('legacy word-search settings preserve a 12x12 grid without changing its direction mode', () => {
  const settings = normalizeGiftGameSettings({
    enabledGames: ['word-search'],
    wordSearchSize: 12,
    wordSearchDifficulty: 'easy'
  })

  assert.equal(settings.activitySettings['mots-meles'], '12-easy')
  assert.equal(settings.wordSearchSize, 12)
  assert.equal(settings.wordSearchDifficulty, 'easy')
})

test('activity settings are normalized independently and retain legacy values', () => {
  const settings = normalizeGiftGameSettings({
    enabledGames: ['memory-cadeaux', 'taquin-illustre', 'mots-meles'],
    activitySettings: {
      'memory-cadeaux': '8',
      'taquin-illustre': '4',
      'mots-meles': '12-all-directions'
    }
  })

  assert.deepEqual(settings.enabledGames, ['memory-cadeaux', 'taquin-illustre', 'mots-meles'])
  assert.deepEqual(settings.activitySettings, {
    ...DEFAULT_GIFT_GAME_SETTINGS.activitySettings,
    'memory-cadeaux': '8',
    'taquin-illustre': '4',
    'mots-meles': '12-all-directions'
  })
  assert.equal(settings.memoryPairs, 8)
  assert.equal(settings.puzzleSide, 4)
  assert.equal(settings.wordSearchSize, 12)
  assert.equal(settings.wordSearchDifficulty, 'all-directions')
})

test('invalid activity values fall back without resetting the selected games', () => {
  const settings = normalizeGiftGameSettings({
    enabledGames: ['allume-gateau'],
    activitySettings: { 'allume-gateau': '7' }
  })

  assert.deepEqual(settings.enabledGames, ['allume-gateau'])
  assert.equal(settings.activitySettings['allume-gateau'], '3')
})
