import assert from 'node:assert/strict'
import test from 'node:test'
import copy from './three-game-public-copy.json' with { type: 'json' }
import { CHALLENGES, checkFlag } from './ctf.ts'
import { decide, LEVELS, matchIndex } from './firewall.ts'
import { drawMessages, MESSAGES } from './phishing.ts'
import { makeRng } from './rng.ts'
import { formatGameCopy, threeGameCopy } from './three-game-copy.ts'

const locales = ['fr', 'en', 'es', 'pt', 'de', 'it', 'nl', 'pl', 'ru', 'uk', 'tr', 'ar', 'hi', 'zh', 'ja', 'ko', 'sw'] as const

test('all 17 locales contain complete copy for each of the three games', () => {
  assert.deepEqual(Object.keys(copy).sort(), [...locales].sort())

  for (const locale of locales) {
    const localized = threeGameCopy(locale)
    assert.equal(localized.ctf.rules.length, 4, locale)
    assert.equal(localized.ctf.challenges.length, CHALLENGES.length, locale)
    assert.ok(Object.values(localized.ctf.ui).every(value => typeof value === 'string' && value.length > 0), locale)
    assert.equal(localized.firewall.rules.length, 4, locale)
    assert.equal(localized.firewall.levels.length, LEVELS.length, locale)
    assert.deepEqual(Object.keys(localized.firewall.services).sort(), Object.keys(copy.fr.firewall.services).sort(), locale)
    assert.ok(Object.values(localized.firewall.ui).flatMap(value => typeof value === 'object' ? Object.values(value) : [value]).every(value => typeof value === 'string' && value.length > 0), locale)
    assert.equal(localized.phishing.rules.length, 4, locale)
    assert.equal(localized.phishing.messages.length, MESSAGES.length, locale)
    assert.ok(localized.phishing.messages.every(message => message.context && message.body && message.clues.length > 0), locale)
    assert.ok(Object.values(localized.phishing.ui).every(value => typeof value === 'string' && value.length > 0), locale)

    if (locale !== 'fr') {
      assert.notEqual(localized.ctf.rules[0], copy.fr.ctf.rules[0]!, locale)
      assert.notEqual(localized.ctf.challenges[0]!.story, copy.fr.ctf.challenges[0]!.story, locale)
      assert.notEqual(localized.firewall.rules[0], copy.fr.firewall.rules[0], locale)
      assert.notEqual(localized.phishing.rules[0], copy.fr.phishing.rules[0], locale)
      assert.notEqual(localized.phishing.messages[0]!.body, copy.fr.phishing.messages[0]!.body, locale)
    }

    const placeholderNames = (text: string) => [...text.matchAll(/\{([^}]+)\}/g)].map(match => match[1]).sort()
    const templates: Array<[string, string]> = [
      [localized.ctf.ui.resultText, copy.fr.ctf.ui.resultText],
      [localized.ctf.ui.shiftLabel, copy.fr.ctf.ui.shiftLabel],
      [localized.ctf.ui.challengeHeading, copy.fr.ctf.ui.challengeHeading],
      [localized.firewall.ui.win, copy.fr.firewall.ui.win],
      [localized.phishing.ui.resultText, copy.fr.phishing.ui.resultText],
    ]
    for (const [translated, french] of templates) {
      assert.deepEqual(placeholderNames(translated), placeholderNames(french), locale)
    }
  }
})

test('unsupported locales fail rather than silently falling back to French', () => {
  assert.throws(() => threeGameCopy('xx'), /Missing public game copy/)
  assert.throws(() => threeGameCopy(undefined), /Missing public game copy/)
})

test('localized display data leaves each game decision model unchanged', () => {
  for (const challenge of CHALLENGES) assert.equal(checkFlag(challenge, challenge.flag), true)
  assert.equal(checkFlag(CHALLENGES[0]!, CHALLENGES[1]!.flag), false)

  const firstLevel = LEVELS[0]!
  const allowPacket = { zone: 'maison' as const, port: 443, service: 'Web sécurisé' }
  const blockedPacket = { zone: 'maison' as const, port: 22, service: 'SSH (accès à distance)' }
  assert.equal(matchIndex(firstLevel.rules, allowPacket), 0)
  assert.equal(decide(firstLevel.rules, allowPacket), 'allow')
  assert.equal(matchIndex(firstLevel.rules, blockedPacket), 1)
  assert.equal(decide(firstLevel.rules, blockedPacket), 'block')

  const selected = drawMessages(10, makeRng(2027))
  assert.equal(selected.length, 10)
  assert.equal(selected.filter(message => message.phishing).length, 5)
  assert.equal(selected.filter(message => !message.phishing).length, 5)
  for (const locale of locales) {
    const localized = threeGameCopy(locale).phishing.messages
    assert.deepEqual(
      localized.map(({ id, channel, phishing, linkTarget, attachment }) => ({ id, channel, phishing, linkTarget, attachment })),
      MESSAGES.map(({ id, channel, phishing, link, attachment }) => ({
        id,
        channel,
        phishing,
        linkTarget: link?.target ?? '',
        attachment: attachment ?? '',
      })),
      locale,
    )
  }
})

test('copy interpolation substitutes values without changing game rules', () => {
  assert.equal(formatGameCopy('Niveau {level} · {zone}', { level: 3, zone: 'Bureau' }), 'Niveau 3 · Bureau')
  assert.equal(formatGameCopy('FLAG{value}', {}), 'FLAG{value}')
})
