import assert from 'node:assert/strict'
import { test } from 'node:test'
import { miniBatchCopyForLocale, miniBatchRules, miniBatchText } from './mini-game-batch-copy.ts'
import {
  miniCakeCopy,
  miniCakeCopyForLocale,
  miniCakeRules,
  miniMemoryCards,
  miniMemoryResult,
  miniSimonColor,
  miniSimonColorsForLocale,
  miniSimonLost,
} from './mini-game-followup-copy.ts'
import {
  MINI_GAME_LOCALES,
  MINI_GAME_UI_KEYS,
  miniDifferenceLabel,
  miniDifferenceResult,
  miniDifferenceRules,
  miniGameCatalogCopy,
  miniGameCatalogForLocale,
  miniGameCatalogHasLocale,
  miniSceneDescription,
  miniText,
  miniUi,
  miniWordSearchResult,
  miniWordSearchRules,
  miniWordSearchWords,
} from './mini-game-copy.ts'

test('every mini-game catalog entry has localized titles and descriptions in every locale', () => {
  const french = miniGameCatalogForLocale('fr')
  assert.equal(Object.keys(french).length, 24)

  for (const locale of MINI_GAME_LOCALES) {
    const catalog = miniGameCatalogForLocale(locale)
    assert.deepEqual(Object.keys(catalog).sort(), Object.keys(french).sort(), `catalog keys for ${locale}`)

    for (const [slug, frenchCopy] of Object.entries(french)) {
      assert.ok(miniGameCatalogHasLocale(slug, locale), `${locale}/${slug} is explicitly translated`)
      const localized = catalog[slug]
      assert.ok(localized, `${locale}/${slug} entry`)
      assert.ok(localized.title.trim(), `${locale}/${slug} title`)
      assert.ok(localized.description.trim(), `${locale}/${slug} description`)
      if (locale !== 'fr') {
        assert.notEqual(localized.title, frenchCopy.title, `${locale}/${slug} title is still French`)
        assert.notEqual(localized.description, frenchCopy.description, `${locale}/${slug} description is still French`)
      }
    }
  }
})

test('spot-the-difference prompts, labels, and outcomes are localized in every locale', () => {
  const frenchLabels = Array.from({ length: 8 }, (_, id) => miniDifferenceLabel('fr', id))
  const frenchRules = miniDifferenceRules('fr', 5, 5)

  for (const locale of MINI_GAME_LOCALES) {
    const labels = Array.from({ length: 8 }, (_, id) => miniDifferenceLabel(locale, id))
    const rules = miniDifferenceRules(locale, 5, 5)
    assert.ok(labels.every(Boolean), `${locale} difference labels`)
    assert.ok(rules.every(Boolean), `${locale} rules`)
    if (locale !== 'fr') {
      assert.notDeepEqual(labels, frenchLabels, `${locale} difference labels`)
      assert.notDeepEqual(rules, frenchRules, `${locale} rules`)
      labels.forEach((label, index) => assert.notEqual(label, frenchLabels[index], `${locale} difference label ${index}`))
      rules.forEach((rule, index) => assert.notEqual(rule, frenchRules[index], `${locale} rule ${index}`))
    }
    const won = miniDifferenceResult(locale, true, 5, '00:42', 2, [])
    const lost = miniDifferenceResult(locale, false, 5, '00:42', 0, labels)
    assert.match(won, /00:42/)
    assert.match(lost, new RegExp(labels[0]!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    if (locale !== 'fr') {
      assert.notEqual(won, miniDifferenceResult('fr', true, 5, '00:42', 2, []), `${locale} win result`)
      assert.notEqual(lost, miniDifferenceResult('fr', false, 5, '00:42', 0, frenchLabels), `${locale} loss result`)
    }
  }
})

test('word-search prompts, outcomes, and the full word bank exist in every locale', () => {
  const frenchWords = miniWordSearchWords('fr')
  const frenchRules = miniWordSearchRules('fr')
  assert.equal(frenchWords.length, 23)

  for (const locale of MINI_GAME_LOCALES) {
    const words = miniWordSearchWords(locale)
    const rules = miniWordSearchRules(locale)
    assert.equal(words.length, frenchWords.length, `${locale} word-bank size`)
    assert.ok(words.every(word => /^[A-Z]+$/.test(word)), `${locale} words use the grid alphabet`)
    for (const size of [8, 10, 12]) {
      const required = size === 8 ? 5 : size === 10 ? 7 : 9
      assert.ok(words.filter(word => word.length <= size).length >= required, `${locale} has enough words for ${size}x${size}`)
    }
    assert.ok(rules.every(Boolean), `${locale} rules`)
    const result = miniWordSearchResult(locale, '00:42')
    assert.match(result, /00:42/)
    if (locale !== 'fr') {
      assert.notDeepEqual(words, frenchWords, `${locale} word bank`)
      assert.notDeepEqual(rules, frenchRules, `${locale} rules`)
      words.forEach((word, index) => {
        if (frenchWords[index] !== 'CODE') {
          assert.notEqual(word, frenchWords[index], `${locale} word ${index} is still French`)
        }
      })

      rules.forEach((rule, index) => assert.notEqual(rule, frenchRules[index], `${locale} rule ${index}`))
      assert.notEqual(result, miniWordSearchResult('fr', '00:42'), `${locale} result`)
    }
  }
})

test('the birthday-scene accessibility description is localized in every locale', () => {
  const french = miniSceneDescription('fr')
  for (const locale of MINI_GAME_LOCALES) {
    const description = miniSceneDescription(locale)
    assert.ok(description.trim(), `${locale} scene description`)
    if (locale !== 'fr') assert.notEqual(description, french, `${locale} scene description`)
  }
})

test('Simon and memory gameplay copy, labels, and accessibility text are localized', () => {
  for (const locale of MINI_GAME_LOCALES) {
    for (const color of ['rose', 'violet', 'yellow', 'turquoise'] as const) {
      const value = miniSimonColor(locale, color)
      assert.ok(value.trim(), `${locale}/Simon/${color} accessibility label`)
      if (locale !== 'fr') assert.notEqual(value, miniSimonColor('fr', color), `${locale}/Simon/${color}`)
    }
    const lost = miniSimonLost(locale, 4)
    assert.match(lost, /4/)
    if (locale !== 'fr') assert.notEqual(lost, miniSimonLost('fr', 4), `${locale}/Simon loss result`)

    const cards = miniMemoryCards(locale)
    const easy = miniUi(locale, 'easy')
    assert.ok(cards.trim(), `${locale}/Memory card count`)
    assert.ok(easy.trim(), `${locale}/Memory difficulty`)
    if (locale !== 'fr') {
      assert.notEqual(cards, miniMemoryCards('fr'), `${locale}/Memory card count`)
      assert.notEqual(easy, miniUi('fr', 'easy'), `${locale}/Memory difficulty`)
    }
    const memoryResult = miniMemoryResult(locale, 7, '00:42')
    assert.match(memoryResult, /7/)
    assert.match(memoryResult, /00:42/)
    if (locale !== 'fr') assert.notEqual(memoryResult, miniMemoryResult('fr', 7, '00:42'), `${locale}/Memory result`)
  }

  for (const locale of MINI_GAME_LOCALES) {
    const colors = miniSimonColorsForLocale(locale)
    assert.equal(Object.keys(colors).length, 4, `${locale}/Simon candle colors`)
  }
})

test('stacking-cake gameplay, result, and accessibility copy is localized', () => {
  const french = miniCakeCopyForLocale('fr')

  for (const locale of MINI_GAME_LOCALES) {
    const copy = miniCakeCopyForLocale(locale)
    assert.equal(copy.rules.length, 4, `${locale}/cake rule count`)
    copy.rules.forEach((rule, index) => {
      assert.ok(rule.trim(), `${locale}/cake rule ${index}`)
      if (locale !== 'fr') assert.notEqual(rule, french.rules[index], `${locale}/cake rule ${index}`)
    })

    for (const key of ['floorLabel', 'perfectLabel', 'perfect', 'perfectCombo', 'won', 'lost', 'aria', 'place'] as const) {
      assert.ok(copy[key].trim(), `${locale}/cake/${key}`)
      if (locale !== 'fr') assert.notEqual(copy[key], french[key], `${locale}/cake/${key}`)
    }

    const rules = miniCakeRules(locale, 15)
    assert.equal(rules.length, 4, `${locale}/cake rendered rules`)
    assert.ok(rules[3]!.includes('15'), `${locale}/cake target`)
    const won = miniCakeCopy(locale, 'won', { count: 15 })
    const lost = miniCakeCopy(locale, 'lost', { count: 8 })
    const aria = miniCakeCopy(locale, 'aria', { count: 8 })
    const combo = miniCakeCopy(locale, 'perfectCombo', { count: 3 })
    for (const text of [won, lost, aria, combo]) assert.doesNotMatch(text, /\{[^}]+\}/, `${locale}/cake interpolation`)
    assert.match(won, /15/)
    assert.match(lost, /8/)
    assert.match(aria, /8/)
    assert.match(combo, /3/)

    if (locale !== 'fr') {
      assert.notEqual(won, miniCakeCopy('fr', 'won', { count: 15 }), `${locale}/cake win result`)
      assert.notEqual(lost, miniCakeCopy('fr', 'lost', { count: 8 }), `${locale}/cake loss result`)
      assert.notEqual(aria, miniCakeCopy('fr', 'aria', { count: 8 }), `${locale}/cake accessibility`)
    }
  }
})

test('missing mini-game UI and explicit locale copy never fall back silently', () => {
  assert.throws(() => miniUi('de', 'unknown-control'), /locale "de".*unknown-control/)
  assert.throws(() => miniText('ja', { fr: 'Texte français', en: 'English text' }), /locale "ja"/)
  assert.equal(miniText('ja', { fr: 'Texte français', ja: '日本語の文章' }), '日本語の文章')
  assert.equal(miniGameCatalogHasLocale('missing-game', 'en'), false)
  assert.equal(miniGameCatalogCopy('missing-game', 'en'), undefined)
})

test('every shared mini-game control has an explicit entry in all 17 locales', () => {
  for (const locale of MINI_GAME_LOCALES) {
    for (const key of MINI_GAME_UI_KEYS) {
      assert.ok(miniUi(locale, key).trim(), `${locale}/${key}`)
    }
  }
})

test('AllumeGateau, BougiesBinaires, and CasseCoffre copy data is complete in every locale', () => {
  const french = miniBatchCopyForLocale('fr')
  const frenchKeys = Object.keys(french).sort()

  for (const locale of MINI_GAME_LOCALES) {
    const copy = miniBatchCopyForLocale(locale)
    assert.deepEqual(Object.keys(copy).sort(), frenchKeys, `${locale} batch-copy keys`)

    for (const key of frenchKeys as (keyof typeof french)[]) {
      const source = french[key]
      const localized = copy[key]
      const sourceItems = Array.isArray(source) ? source : [source]
      const localizedItems = Array.isArray(localized) ? localized : [localized]
      assert.equal(localizedItems.length, sourceItems.length, `${locale}/${key} item count`)
      localizedItems.forEach((item, index) => {
        assert.ok(item.trim(), `${locale}/${key}/${index} is present`)
        if (locale !== 'fr') assert.notEqual(item, sourceItems[index], `${locale}/${key}/${index} is still French`)
      })
    }

    const rules = miniBatchRules(locale, 'binary', { rounds: 5 })
    assert.equal(rules.length, 3)
    assert.ok(rules.every(rule => !/\{\w+\}/.test(rule)), `${locale} binary rule placeholders`)
    const singularResult = miniBatchText(locale, 'codeWonOne', { tries: 1 })
    const pluralResult = miniBatchText(locale, 'codeWonMany', { tries: 3 })
    assert.ok(singularResult.trim(), `${locale} singular result`)
    assert.ok(pluralResult.includes('3'), `${locale} plural result interpolation`)
    assert.ok(!/\{\w+\}/.test(singularResult + pluralResult), `${locale} result placeholders`)

    for (const key of ['moves', 'hints', 'hint', 'medium', 'easy', 'hard', 'candles', 'round', 'target', 'time', 'attempts', 'none', 'symbol']) {
      const label = miniUi(locale, key)
      assert.ok(label.trim(), `${locale}/${key} label`)
      if (locale !== 'fr') assert.notEqual(label, miniUi('fr', key), `${locale}/${key} is still French`)
    }
  }
})
