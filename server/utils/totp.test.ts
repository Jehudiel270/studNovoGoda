import assert from 'node:assert/strict'
import test from 'node:test'
import { base32, hashCode, matchSecondFactor, matchStep, seal, totp, unseal } from './totp.ts'

test('TOTP follows the RFC 6238 SHA-1 test vector and rejects a replayed step', () => {
  const secret = base32(Buffer.from('12345678901234567890'))
  const code = '287082'
  assert.equal(totp(secret, 1), code)
  assert.equal(matchStep(secret, code, 0, 59_000), 1)
  assert.equal(matchStep(secret, code, 1, 59_000), undefined)
  assert.equal(matchStep(secret, 'bad', 0, 59_000), undefined)
})

test('a recovery code matches only its stored hash and can be removed once', () => {
  const account = { totpSecret: null, totpStep: 0, totpRecovery: [hashCode('a1b2c3d4e5')] }
  assert.deepEqual(matchSecondFactor(account, 'A1B2C3D4E5'), {
    type: 'recovery',
    hash: hashCode('a1b2c3d4e5')
  })
  assert.equal(matchSecondFactor({ ...account, totpRecovery: [] }, 'a1b2c3d4e5'), undefined)
})

test('TOTP secrets are encrypted and authenticated at rest', () => {
  const previous = process.env.NUXT_SESSION_PASSWORD
  process.env.NUXT_SESSION_PASSWORD = 'test-session-secret-that-is-not-used-outside-this-test'
  try {
    const encrypted = seal('manual-enrollment-secret')
    assert.notEqual(encrypted, 'manual-enrollment-secret')
    assert.equal(unseal(encrypted), 'manual-enrollment-secret')
    const corrupted = Buffer.from(encrypted, 'base64')
    const lastByte = corrupted.length - 1
    corrupted[lastByte] = corrupted[lastByte]! ^ 1
    assert.throws(() => unseal(corrupted.toString('base64')))
  } finally {
    if (previous === undefined) delete process.env.NUXT_SESSION_PASSWORD
    else process.env.NUXT_SESSION_PASSWORD = previous
  }
})
