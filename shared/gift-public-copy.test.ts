import assert from 'node:assert/strict'
import test from 'node:test'
import { giftPublicCopy, giftPublicMetaDescription, giftRecipientGreeting } from './gift-public-copy.ts'
import { algorithmStudioError, MOTION_EFFECT_IDS, normalizePublicExperienceLanguage, publicExperienceText, publicMotionEffectCopy } from './public-experience-copy.ts'
import { MINI_GAMES, localizedMiniGameCopy } from '../app/data/mini-jeux.ts'
import { ANALYSTE_GAMES, localizedAnalysteGameCopy } from '../app/data/analyste-jeux.ts'
import { GIFT_GAME_CATALOG, localizedGiftGameCatalog } from '../app/data/gift-game-catalog.ts'
import { GAME_LOCALES, GAME_SOURCE_COPY, gameSourceText } from '../app/utils/games/game-copy-registry.ts'

test('public copy follows the site locale and falls back to French for unknown locales', () => {
  assert.equal(giftPublicCopy('ja-JP').open, 'サイトを開く')
  assert.equal(giftPublicCopy('unknown').open, giftPublicCopy('fr').open)
})

test('gift-site share descriptions are localized and include the recipient and brand', () => {
  const languages = ['fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw']
  for (const language of languages) {
    const description = giftPublicMetaDescription(language, 'Alex')
    assert.ok(description.includes('Alex'), language)
    assert.ok(description.includes('STUDNOVOGODA'), language)
  }
  assert.equal(giftPublicMetaDescription('unknown', 'Alex'), giftPublicMetaDescription('fr', 'Alex'))
})

test('registered game source strings have a non-empty native translation in every supported locale', () => {
  for (const [key, translations] of Object.entries(GAME_SOURCE_COPY)) {
    for (const language of GAME_LOCALES) {
      const value = translations[language]
      assert.ok(value?.trim(), `${key}/${language} has no translation`)
      if (language !== 'fr') {
        assert.notEqual(value, translations.fr, `${key}/${language} must not reuse French`)
      }
      assert.equal(gameSourceText(language, key as keyof typeof GAME_SOURCE_COPY), value)
    }
  }
  assert.equal(gameSourceText('unknown', 'exact'), GAME_SOURCE_COPY.exact.fr)
})

test('mini-game and analyst metadata uses locale-aware copy with French fallback', () => {
  const simon = MINI_GAMES.find(game => game.slug === 'simon-bougies')!
  assert.equal(localizedMiniGameCopy(simon, 'en').title, 'Candle Simon')
  assert.equal(localizedMiniGameCopy(simon, 'unknown').title, 'Simon des bougies')
  const seuil = ANALYSTE_GAMES.find(game => game.slug === 'seuil-rentabilite')!
  assert.equal(localizedAnalysteGameCopy(seuil, 'en').title, 'Break-even Point')
  assert.equal(localizedAnalysteGameCopy(seuil, 'unknown').title, 'Seuil de rentabilité')
  const languages = ['fr','en','es','pt','de','it','nl','pl','ru','uk','tr','ar','hi','zh','ja','ko','sw']
  for (const language of languages) {
    assert.ok(localizedMiniGameCopy(simon, language).title)
    assert.ok(localizedAnalysteGameCopy(seuil, language).title)
  }
})

test('the displayed game catalogue follows the saved site language for every game type', () => {
  const languages = ['fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw']
  for (const language of languages) {
    const localized = localizedGiftGameCatalog(language)
    assert.equal(localized.length, GIFT_GAME_CATALOG.length)
    assert.deepEqual(localized.map(game => game.id), GIFT_GAME_CATALOG.map(game => game.id))
    assert.ok(localized.every(game => game.title.trim() && game.description.trim() && game.categoryLabel.trim()), language)
  }
  assert.notEqual(localizedGiftGameCatalog('en').find(game => game.id === 'memory-game')?.title, GIFT_GAME_CATALOG.find(game => game.id === 'memory-game')?.title)
})

test('recipient gender only selects gendered greetings where the language supports them', () => {
  assert.equal(giftRecipientGreeting('fr', 'female'), 'Chère')
  assert.equal(giftRecipientGreeting('fr', 'male'), 'Cher')
  assert.equal(giftRecipientGreeting('es', 'female'), 'Bienvenida')
  assert.equal(giftRecipientGreeting('es', 'male'), 'Bienvenido')
  assert.equal(giftRecipientGreeting('it', 'female'), 'Benvenuta')
  assert.equal(giftRecipientGreeting('pt', 'male'), 'Bem-vindo')
  assert.equal(giftRecipientGreeting('fr', 'nonbinary'), undefined)
  assert.equal(giftRecipientGreeting('en', 'female'), undefined)
})

test('public experience copy normalizes locale tags and falls back to French', () => {
  assert.equal(normalizePublicExperienceLanguage(' JA-jp '), 'ja')
  assert.equal(normalizePublicExperienceLanguage('zh_CN'), 'zh')
  assert.equal(normalizePublicExperienceLanguage('unknown'), 'fr')
  assert.equal(normalizePublicExperienceLanguage(undefined), 'fr')
  assert.equal(publicExperienceText('ja-JP', 'all'), 'すべて')
  assert.equal(publicExperienceText('unknown', 'all'), publicExperienceText('fr', 'all'))
})

test('experience UI, game shell and algorithm studio copy is available in all supported locales', () => {
  const languages = ['fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw']
  for (const language of languages) {
    assert.ok(publicExperienceText(language, 'skip'))
    assert.ok(publicExperienceText(language, 'runAlgorithm'))
    assert.ok(publicExperienceText(language, 'emptyGallery'))
    assert.ok(publicExperienceText(language, 'replayGame'))
    assert.ok(publicExperienceText(language, 'pythonSourceError'))
    assert.ok(publicExperienceText(language, 'gameRules'))
    assert.ok(publicExperienceText(language, 'howToPlay'))
    assert.ok(publicExperienceText(language, 'play'))
  }
  assert.equal(algorithmStudioError(new Error('Valeur invalide.'), 'en'), 'An unexpected error occurred.')
  assert.equal(algorithmStudioError(new Error('Taille doit être un nombre valide.'), 'es', 'Taille'), 'Taille debe ser un número válido.')
})

test('every Souvenirs animation has a localized name and description in each supported locale', () => {
  const languages = ['fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw']
  assert.equal(MOTION_EFFECT_IDS.length, 50)
  for (const language of languages) {
    for (const [index, id] of MOTION_EFFECT_IDS.entries()) {
      const copy = publicMotionEffectCopy(language, id, index >= 22)
      assert.ok(copy.name, `${language}/${id} should have a name`)
      assert.ok(copy.note, `${language}/${id} should have a description`)
    }
  }
  assert.equal(publicMotionEffectCopy('en', 'multi-scatter', true).name, 'Scatter')
  assert.equal(publicMotionEffectCopy('unknown', 'curtain', false).name, 'Rideau')
})
