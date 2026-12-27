import assert from 'node:assert/strict'
import test from 'node:test'
import { MINI_GAME_LOCALES, normalizeMiniGameLocale, miniGameCatalogCopy, miniUi } from '../components/mini-jeux/mini-game-copy.ts'
import { MINI_GAMES, localizedMiniGameCopy, miniGameCategoryLabel } from './mini-jeux.ts'

test('all mini-games expose complete saved-site locale catalog copy', () => {
  for (const locale of MINI_GAME_LOCALES) {
    for (const game of MINI_GAMES) {
      const copy = localizedMiniGameCopy(game, locale)
      assert.ok(copy.title, `${locale} ${game.slug} title`)
      assert.ok(copy.description, `${locale} ${game.slug} description`)
      assert.ok(copy.category, `${locale} ${game.slug} category`)
      assert.ok(miniGameCatalogCopy(game.slug, locale), `${locale} catalog ${game.slug}`)
    }
    for (const category of ['fete', 'geek', 'cyber'] as const) {
      const label = miniGameCategoryLabel(category, locale)
      assert.ok(label.trim(), `${locale} ${category} category`)
    }
  }
  assert.equal(miniGameCategoryLabel('cyber', 'en'), '🔐 Cybersecurity')
  assert.equal(miniGameCategoryLabel('cyber', 'es'), '🔐 Ciberseguridad')
})

test('native mini-game controls are covered and unsupported locales use French', () => {
  for (const locale of MINI_GAME_LOCALES) {
    assert.ok(miniUi(locale, 'play'), `${locale} play`)
    assert.ok(miniUi(locale, 'rules'), `${locale} rules`)
    assert.ok(miniUi(locale, 'retry'), `${locale} retry`)
  }
  assert.equal(normalizeMiniGameLocale('xx-YY'), 'fr')
  assert.equal(normalizeMiniGameLocale(' JA-jp '), 'ja')
  assert.equal(normalizeMiniGameLocale(undefined), 'fr')
})
