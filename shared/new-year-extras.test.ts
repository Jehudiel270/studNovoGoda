import assert from 'node:assert/strict'
import test from 'node:test'
import { getNewYearExtraActivities, getNewYearExtrasCopy, newYearExtraIds } from './new-year-extras.ts'
import { newYearDefaults } from './new-year.ts'

test('the activity catalog has complete labels for every supported language', () => {
  for (const language of ['fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw']) {
    const { activities } = getNewYearExtrasCopy(language)
    assert.deepEqual(Object.keys(activities).sort(), [...newYearExtraIds].sort(), language)
    assert.ok(Object.values(activities).every(label => label.trim().length > 0), language)
  }
})

test('only enabled activities are shown and the photo tree requires photos', () => {
  const settings = {
    ...newYearDefaults,
    retro: '',
    guestbook: false,
    cities: false,
    fortune: false,
    wheelOn: false,
    lantern: false,
    painter: false,
    music: false,
    booth: false,
    boxes: false,
    toast: false,
    globe: false,
    garland: false,
    village: false,
    tree: true,
    game: false,
    frost: false,
    fireworks: false,
    capsule: false,
    card: false,
    share: false
  }

  assert.deepEqual(getNewYearExtraActivities(settings, 0, 'fr'), [])
  assert.deepEqual(getNewYearExtraActivities(settings, 2, 'fr').map(activity => activity.id), ['tree'])
})

test('language tags use their base language and unknown locales fall back to French', () => {
  assert.equal(getNewYearExtrasCopy('fr-CA').title, getNewYearExtrasCopy('fr').title)
  assert.equal(getNewYearExtrasCopy('unknown').title, getNewYearExtrasCopy('fr').title)
})
