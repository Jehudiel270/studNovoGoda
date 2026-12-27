import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { ANALYSTE_GAME_LOCALES } from '../utils/analyste/analyste-game-copy.ts'
import { analysteGameConsumerText } from '../utils/analyste/analyste-game-consumer-copy.ts'
import { KPI_QUESTIONS } from '../utils/analyste/kpi.ts'
import { POOL as PARETO_POOL } from '../utils/analyste/pareto.ts'
import { LINK_LABEL, SCENARIOS } from '../utils/analyste/correlation.ts'
import { ROOT_SCENARIOS } from '../utils/analyste/rootcause.ts'

const COMPONENTS = ['BonKpi', 'Pareto80', 'CorrelationCausalite', 'CinqPourquoi'] as const
const VALID_ENGLISH_COPY = new Set(['Net Promoter Score (NPS)', 'Score'])

function stringsPassedToA(source: string): Set<string> {
  const strings = new Set<string>()

  for (let i = 0; (i = source.indexOf('a(', i)) >= 0; i += 2) {
    let end = i + 2
    let depth = 1
    let quote = ''
    let escaped = false
    for (; end < source.length && depth > 0; end++) {
      const char = source[end]!
      if (quote) {
        if (escaped) escaped = false
        else if (char === '\\') escaped = true
        else if (char === quote) quote = ''
        continue
      }
      if (char === '\'' || char === '"' || char === '`') quote = char
      else if (char === '(') depth++
      else if (char === ')') depth--
    }

    const args = source.slice(i + 2, end - 1)
    for (const match of args.matchAll(/'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"/g)) {
      const text = (match[1] ?? match[2] ?? '').replace(/\\'/g, '\'')
      if (/\p{L}/u.test(text) && !['won', 'lost', 'true', 'false'].includes(text)) strings.add(text)
    }
  }

  const rules = source.match(/const rules = \[([\s\S]*?)\n\]/)
  if (rules) {
    for (const match of rules[1]!.matchAll(/'([^']+)'/g)) strings.add(match[1]!)
  }
  return strings
}

function gameCopyTexts(): Set<string> {
  const strings = new Set<string>()
  for (const question of KPI_QUESTIONS) {
    strings.add(question.situation)
    strings.add(question.answer)
    strings.add(question.why)
    question.wrong.forEach((text) => strings.add(text))
  }
  for (const text of PARETO_POOL) strings.add(text)
  for (const scenario of SCENARIOS) {
    strings.add(scenario.text)
    strings.add(scenario.why)
  }
  Object.values(LINK_LABEL).forEach((text) => strings.add(text))
  for (const scenario of ROOT_SCENARIOS) {
    strings.add(scenario.title)
    strings.add(scenario.problem)
    strings.add(scenario.root)
    strings.add(scenario.action)
    for (const level of scenario.levels) {
      strings.add(level.question)
      strings.add(level.ok)
      strings.add(level.why)
      level.bad.forEach((text) => strings.add(text))
    }
  }
  for (const component of COMPONENTS) {
    const url = new URL(`../components/analyste/jeux/${component}.vue`, import.meta.url)
    stringsPassedToA(readFileSync(fileURLToPath(url), 'utf8')).forEach((text) => strings.add(text))
  }
  return strings
}

test('the four direct analyst-game consumers localize every visible string in all 17 locales', () => {
  const sourceTexts = gameCopyTexts()
  const missing: string[] = []
  assert.equal(ANALYSTE_GAME_LOCALES.length, 17)

  for (const locale of ANALYSTE_GAME_LOCALES.filter((value) => value !== 'fr')) {
    for (const source of sourceTexts) {
      if (!/\p{L}/u.test(source)) continue
      const translated = analysteGameConsumerText(locale, source)
      if (translated.startsWith(`⟦${locale}⟧`)) {
        missing.push(`${locale}: ${source}`)
        continue
      }
      assert.ok(translated.length > 0, `${locale} has empty copy: ${source}`)
      if (locale !== 'en' || !VALID_ENGLISH_COPY.has(source)) {
        assert.notEqual(translated, source, `${locale} falls back to French: ${source}`)
      }
      if (source.length > 24 && locale !== 'en') {
        assert.notEqual(translated, analysteGameConsumerText('en', source), `${locale} falls back to English: ${source}`)
      }
    }
  }
  if (missing.length) {
    const sources = [...new Set(missing.map((entry) => entry.slice(entry.indexOf(':') + 2)))]
    assert.fail(`Untranslated copy (${missing.length}): ${sources.join(' | ')}`)
  }
})

test('localizing displayed copy does not mutate game answers or numeric data', () => {
  const before = structuredClone({ KPI_QUESTIONS, PARETO_POOL, SCENARIOS, LINK_LABEL, ROOT_SCENARIOS })

  for (const locale of ANALYSTE_GAME_LOCALES) {
    for (const question of KPI_QUESTIONS) {
      analysteGameConsumerText(locale, question.situation)
      analysteGameConsumerText(locale, question.answer)
      question.wrong.forEach((text) => analysteGameConsumerText(locale, text))
    }
    for (const scenario of SCENARIOS) analysteGameConsumerText(locale, scenario.text)
    for (const scenario of ROOT_SCENARIOS) analysteGameConsumerText(locale, scenario.problem)
  }

  assert.deepEqual({ KPI_QUESTIONS, PARETO_POOL, SCENARIOS, LINK_LABEL, ROOT_SCENARIOS }, before)
  assert.ok(KPI_QUESTIONS.every((question) => typeof question.situation === 'string' && question.wrong.length === 3))
  assert.ok(ROOT_SCENARIOS.every((scenario) => scenario.levels.length === 4))
})
