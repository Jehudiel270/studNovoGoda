import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_TYPOGRAPHY,
  isTypographyPreset,
  TYPOGRAPHY_CHOICES,
  typographyStyles
} from './typography.ts'

test('Orbitron is an optional catalog choice without replacing the default', () => {
  assert.equal(TYPOGRAPHY_CHOICES.length, 14)
  assert.ok(TYPOGRAPHY_CHOICES.some(choice => choice.value === 'orbitron-dm-sans'))
  assert.equal(DEFAULT_TYPOGRAPHY, 'dm-serif-dm-sans')
  assert.equal(isTypographyPreset('orbitron-dm-sans'), true)
})

test('every catalog typography preset has a complete preview style', () => {
  for (const choice of TYPOGRAPHY_CHOICES) {
    const styles = typographyStyles(choice.value)
    assert.ok(styles['--font-body'])
    assert.ok(styles['--font-display'])
    assert.ok(styles['--font-display-weight'])
    assert.ok(styles['--font-display-heavy-weight'])
  }
})

test('Orbitron styles retain DM Sans for body copy and use the heaviest display weight', () => {
  assert.deepEqual(typographyStyles('orbitron-dm-sans'), {
    '--font-body': '"DM Sans", Inter, ui-sans-serif, system-ui, sans-serif',
    '--font-display': 'Orbitron, "DM Sans", sans-serif',
    '--font-display-weight': '900',
    '--font-display-heavy-weight': '900'
  })
  assert.equal(typographyStyles(DEFAULT_TYPOGRAPHY)['--font-display-weight'], '500')
  assert.equal(typographyStyles(DEFAULT_TYPOGRAPHY)['--font-display-heavy-weight'], '600')
})
