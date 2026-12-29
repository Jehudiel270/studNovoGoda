import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_GIFT_LETTER_MEANINGS,
  lettersForName,
  normalizeLetterExperienceStyle,
  normalizeGiftLetterMeanings,
  resolveGiftLetterMeanings
} from './letter-experience.ts'

test('letter experience defaults to the animated Annif Réa orbit and preserves the ZIP variant', () => {
  assert.equal(normalizeLetterExperienceStyle(undefined), 'annif-rea')
  assert.equal(normalizeLetterExperienceStyle('annif-rea'), 'annif-rea')
  assert.equal(normalizeLetterExperienceStyle('claude-zip'), 'claude-zip')
  assert.equal(normalizeLetterExperienceStyle('unknown'), 'annif-rea')
})

test('letter chapters use unique plain A–Z entries and ignore blank values', () => {
  assert.deepEqual(normalizeGiftLetterMeanings({
    A: '  Attentionnée  ',
    B: '',
    'AA': 'Invalid key',
    C: '<script>unsafe</script>'
  }), { A: 'Attentionnée', C: '<script>unsafe</script>' })
})

test('name letters remove accents and punctuation while keeping first occurrence order', () => {
  assert.deepEqual(lettersForName('Éléonore D’Arcy'), ['E', 'L', 'O', 'N', 'R', 'D', 'A', 'C', 'Y'])
})

test('letter chapters resolve every displayed letter from overrides, user defaults, then built-ins', () => {
  const meanings = resolveGiftLetterMeanings('Éva K.', { E: 'Épatante', V: '   ' }, { V: 'Vive' })

  assert.deepEqual(meanings, {
    E: 'Épatante',
    V: 'Vive',
    A: DEFAULT_GIFT_LETTER_MEANINGS.A,
    K: DEFAULT_GIFT_LETTER_MEANINGS.K
  })
  assert.equal(Object.keys(DEFAULT_GIFT_LETTER_MEANINGS).length, 26)
})
