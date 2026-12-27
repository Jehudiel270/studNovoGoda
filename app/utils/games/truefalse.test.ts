import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FACTS, drawFacts, factsForLocale } from './truefalse.ts'
import { makeRng } from './rng.ts'

const LOCALES = [
  'fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw',
] as const

test('all true/false facts and explanations are explicitly translated for every site locale', () => {
  for (const locale of LOCALES) {
    const localized = factsForLocale(locale)
    assert.equal(localized.length, FACTS.length, `${locale} corpus size`)

    localized.forEach((fact, index) => {
      assert.ok(fact.text.trim(), `${locale}/${index} question`)
      assert.ok(fact.why.trim(), `${locale}/${index} explanation`)
      assert.equal(fact.answer, FACTS[index]!.answer, `${locale}/${index} answer remains unchanged`)
      assert.equal(fact.tag, FACTS[index]!.tag, `${locale}/${index} category remains unchanged`)
      if (locale !== 'fr') {
        assert.notEqual(fact.text, FACTS[index]!.text, `${locale}/${index} question is not French`)
        assert.notEqual(fact.why, FACTS[index]!.why, `${locale}/${index} explanation is not French`)
      }
      if (locale !== 'fr' && locale !== 'en') {
        const english = factsForLocale('en')[index]!
        assert.notEqual(fact.text, english.text, `${locale}/${index} question is not English`)
        assert.notEqual(fact.why, english.why, `${locale}/${index} explanation is not English`)
      }
    })
  }
})

test('the game draw uses the selected site locale for both a fact and its explanation', () => {
  const drawn = drawFacts(10, makeRng(2), 'es')
  const octopus = drawn.find(fact => fact.text.includes('pulpo'))

  assert.ok(octopus)
  assert.equal(octopus.answer, true)
  assert.match(octopus.text, /tres corazones/)
  assert.match(octopus.why, /branquias/)
  assert.equal(drawn.length, 10)
})

test('French remains the default for callers that do not provide a locale', () => {
  assert.deepEqual(drawFacts(FACTS.length, makeRng(27)), drawFacts(FACTS.length, makeRng(27), 'fr'))
})
