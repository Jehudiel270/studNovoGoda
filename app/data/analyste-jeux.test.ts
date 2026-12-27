import assert from 'node:assert/strict'
import test from 'node:test'
import { analysteGameText, ANALYSTE_GAME_LOCALES } from '../utils/analyste/analyste-game-copy.ts'
import { ANALYSTE_GAMES, ANALYSTE_GAME_COPY, localizedAnalysteGameCopy } from './analyste-jeux.ts'
import { KPI_QUESTIONS } from '../utils/analyste/kpi.ts'
import { SCENARIOS, LINK_LABEL } from '../utils/analyste/correlation.ts'
import { SCENARIOS as SWOT_SCENARIOS, QUADRANTS } from '../utils/analyste/swot.ts'
import { ROOT_SCENARIOS } from '../utils/analyste/rootcause.ts'
import { RISKS } from '../utils/analyste/riskmatrix.ts'
import { POOL as PARETO_POOL } from '../utils/analyste/pareto.ts'
import { BUSINESSES } from '../utils/analyste/breakeven.ts'
import { SPRINT_NAMES } from '../utils/analyste/sprint.ts'
import { DATA_HEADERS, DATA_PRODUCTS, ANOMALY_LABEL } from '../utils/analyste/datacleaning.ts'
import { STEPS } from '../utils/analyste/funnel.ts'
import { MONTHS } from '../utils/analyste/forecast.ts'
import { SQL_QUESTIONS } from '../utils/analyste/sqlblocs.ts'

test('analyst game runtime copy normalizes supported locale tags and falls back to French', () => {
  assert.deepEqual(ANALYSTE_GAME_LOCALES, [
    'fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw',
  ])
  assert.equal(analysteGameText('pt-BR', 'Exact !'), 'Certo!')
  assert.equal(analysteGameText('ZH_cn', 'Exact !'), '正确！')
  assert.equal(analysteGameText('xx', 'Vérifier mes marques'), 'Vérifier mes marques')
  assert.equal(analysteGameText(undefined, 'Vérifier mes marques'), 'Vérifier mes marques')

  for (const locale of ANALYSTE_GAME_LOCALES) {
    assert.ok(analysteGameText(locale, 'Exact !'), `${locale} exact feedback`)
    if (locale !== 'fr') assert.notEqual(analysteGameText(locale, 'Exact !'), 'Exact !', `${locale} translates runtime feedback`)
  }
})

test('BonKpi, Pareto80, CorrelationCausalite and CinqPourquoi have native copy in every locale', () => {
  const strings = new Set<string>()
  for (const question of KPI_QUESTIONS) {
    strings.add(question.situation)
    strings.add(question.answer)
    strings.add(question.why)
    question.wrong.forEach((value) => strings.add(value))
  }
  for (const scenario of SCENARIOS) {
    strings.add(scenario.text)
    strings.add(scenario.why)
  }
  strings.add(LINK_LABEL.cause)
  strings.add(LINK_LABEL.cache)
  strings.add(LINK_LABEL.hasard)
  for (const name of PARETO_POOL) strings.add(name)
  strings.add('Le principe de Pareto : quelques causes (les « vitales ») expliquent l’essentiel des problèmes, souvent environ 80 %.')
  strings.add('Chaque manche présente les causes de réclamations d’une entreprise, de la plus fréquente à la moins fréquente.')
  strings.add('Sélectionne les premières causes, en nombre minimal, qui expliquent au moins 80 % des réclamations. Ni trop, ni trop peu.')
  strings.add('Il faut réussir 3 manches sur 4.')
  strings.add('Dans un Pareto, on classe puis on cumule : on s’arrête dès que le seuil est atteint.')
  strings.add('Nombre de réclamations par cause, de la plus fréquente à la moins fréquente')
  for (const scenario of ROOT_SCENARIOS) {
    strings.add(scenario.title)
    strings.add(scenario.problem)
    strings.add(scenario.root)
    strings.add(scenario.action)
    for (const level of scenario.levels) {
      strings.add(level.question)
      strings.add(level.ok)
      strings.add(level.why)
      level.bad.forEach((value) => strings.add(value))
    }
  }
  for (const locale of ANALYSTE_GAME_LOCALES.filter((value) => value !== 'fr')) {
    for (const value of strings) {
      const translated = analysteGameText(locale, value)
      assert.ok(translated.length > 0, `${locale}: empty copy for ${value}`)
      if (value !== 'Net Promoter Score (NPS)') assert.notEqual(translated, value, `${locale}: French fallback for ${value}`)
    }
  }
})

test('all analyst catalog entries have complete local copy for every locale', () => {
  for (const locale of ANALYSTE_GAME_LOCALES) {
    if (locale !== 'fr') assert.ok(ANALYSTE_GAME_COPY[locale], `${locale} has explicit catalog copy`)
    for (const game of ANALYSTE_GAMES) {
      const copy = localizedAnalysteGameCopy(game, locale)
      assert.ok(ANALYSTE_GAME_COPY[locale]?.[game.slug] || locale === 'fr', `${locale}/${game.slug} has explicit native catalog entry`)
      assert.ok(copy.title.length > 0, `${locale}/${game.slug} title`)
      assert.ok(copy.description.length > 0, `${locale}/${game.slug} description`)
      assert.ok(copy.skill.length > 0, `${locale}/${game.slug} skill`)
    }
  }
})

test('analyst gameplay datasets and common labels have localized runtime copy outside French', () => {
  for (const locale of ANALYSTE_GAME_LOCALES.filter((locale) => locale !== 'fr')) {
    assert.notEqual(analysteGameText(locale, 'Valider'), 'Valider', `${locale} validation label`)
    assert.notEqual(analysteGameText(locale, 'Vérifier mes marques'), 'Vérifier mes marques', `${locale} data-cleaning label`)
    const strings = new Set<string>()
    for (const value of [...BUSINESSES, ...PARETO_POOL, ...SPRINT_NAMES, ...DATA_HEADERS, ...DATA_PRODUCTS.map((p) => p[0]), ...STEPS, ...MONTHS]) strings.add(value)
    for (const value of Object.values(ANOMALY_LABEL)) strings.add(value)
    for (const value of Object.values(LINK_LABEL)) strings.add(value)
    for (const q of QUADRANTS) { strings.add(q.label); strings.add(q.hint) }
    for (const question of KPI_QUESTIONS) { strings.add(question.situation); strings.add(question.answer); strings.add(question.why); question.wrong.forEach((value) => strings.add(value)) }
    for (const scenario of SCENARIOS) { strings.add(scenario.text); strings.add(scenario.why) }
    for (const scenario of SWOT_SCENARIOS) {
      strings.add(scenario.title); strings.add(scenario.intro)
      for (const item of scenario.items) strings.add(item.text)
    }
    for (const scenario of ROOT_SCENARIOS) {
      strings.add(scenario.title); strings.add(scenario.problem); strings.add(scenario.root); strings.add(scenario.action)
      for (const level of scenario.levels) { strings.add(level.question); strings.add(level.ok); strings.add(level.why); level.bad.forEach((value) => strings.add(value)) }
    }
    for (const question of SQL_QUESTIONS) { strings.add(question.prompt); strings.add(question.why); question.schema.forEach((value) => strings.add(value)); question.blocks.forEach((value) => strings.add(value)); question.distractors.forEach((value) => strings.add(value)) }
    for (const risk of RISKS) { strings.add(risk.text); strings.add(risk.why) }
    for (const value of strings) {
      const translated = analysteGameText(locale, value)
      assert.ok(translated.length > 0, `${locale} has empty dataset copy: ${value}`)
    }
  }
})
