import assert from 'node:assert/strict'
import test from 'node:test'
import { gamesForLocale } from '../../../data/rea-games.ts'
import { getReaCyberQuiz } from './rea-cyber-quiz-copy.ts'
import { getReaGameCopy, normalizeReaGameLocale, reaGameLocales } from './rea-game-copy-data.ts'

test('normalizes supported saved-site locale tags and falls back to French', () => {
  assert.equal(normalizeReaGameLocale('pt-BR'), 'pt')
  assert.equal(normalizeReaGameLocale('ZH_cn'), 'zh')
  assert.equal(normalizeReaGameLocale(' xx '), 'fr')
  assert.equal(normalizeReaGameLocale(undefined), 'fr')
})

test('localizes the nine core game metadata entries and falls back to French', () => {
  for (const locale of reaGameLocales) {
    const localizedGames = gamesForLocale(locale)
    assert.equal(localizedGames.length, 9)
    assert.ok(localizedGames.every(game => game.title && game.description && game.accent))
    if (locale !== 'fr') assert.notEqual(localizedGames[0]?.title, gamesForLocale('fr')[0]?.title, `${locale} metadata`)
  }
  assert.deepEqual(gamesForLocale('xx'), gamesForLocale('fr'))
})

test('provides localized core game controls for every supported locale', () => {
  const keys = Object.keys(getReaGameCopy('fr'))
  for (const locale of reaGameLocales) {
    const strings = getReaGameCopy(locale)
    for (const key of keys) {
      assert.ok(strings[key], `${locale} is missing ${key}`)
    }
  }
})

test('covers every cybersecurity question and preserves each correct-answer position', () => {
  const ids = ['phishing-detective', 'password-lab', 'cipher-breaker'] as const
  const expectedCorrectIndexes = {
    'phishing-detective': [1, 0, 1, 1],
    'password-lab': [1, 0, 1, 1],
    'cipher-breaker': [0, 0, 0, 0]
  } as const

  for (const locale of reaGameLocales) {
    for (const id of ids) {
      const quiz = getReaCyberQuiz(locale, id)
      assert.equal(quiz.length, 4, `${locale} ${id} question count`)
      if (locale !== 'fr') {
        const frenchQuiz = getReaCyberQuiz('fr', id)
        quiz.forEach((question, questionIndex) => {
          assert.notEqual(question.prompt, frenchQuiz[questionIndex]?.prompt, `${locale} ${id} prompt ${questionIndex}`)
          assert.notEqual(question.explanation, frenchQuiz[questionIndex]?.explanation, `${locale} ${id} explanation ${questionIndex}`)
        })
      }
      quiz.forEach((question, questionIndex) => {
        assert.ok(question.prompt && question.explanation, `${locale} ${id} question ${questionIndex}`)
        assert.equal(question.options.length, 3, `${locale} ${id} options ${questionIndex}`)
        assert.deepEqual(
          question.options.flatMap((option, index) => option.correct ? [index] : []),
          [expectedCorrectIndexes[id][questionIndex]]
        )
      })
    }
  }
})
