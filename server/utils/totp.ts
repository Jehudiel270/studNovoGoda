import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function base32(bytes: Buffer) {
  const bits = [...bytes].map(byte => byte.toString(2).padStart(8, '0')).join('')
  return (bits.match(/.{1,5}/g) ?? [])
    .map(chunk => BASE32_ALPHABET[Number.parseInt(chunk.padEnd(5, '0'), 2)])
    .join('')
}

function decodeBase32(value: string) {
  const normalized = value.toUpperCase().replace(/=+$/, '')
  if (!normalized || !/^[A-Z2-7]+$/.test(normalized)) throw new Error('Secret TOTP Base32 invalide.')
  const bits = [...normalized].map((character) => {
    const index = BASE32_ALPHABET.indexOf(character)
    if (index < 0) throw new Error('Secret TOTP Base32 invalide.')
    return index.toString(2).padStart(5, '0')
  }).join('')
  const bytes = (bits.match(/.{8}/g) ?? []).map(byte => Number.parseInt(byte, 2))
  return Buffer.from(bytes)
}

export function totp(secret: string, step: number) {
  const message = Buffer.alloc(8)
  message.writeBigUInt64BE(BigInt(step))
  const digest = createHmac('sha1', decodeBase32(secret)).update(message).digest()
  const offset = digest[digest.length - 1]! & 0x0f
  const value = digest.readUInt32BE(offset) & 0x7fffffff
  return String(value % 1_000_000).padStart(6, '0')
}

export function matchStep(secret: string, code: string, after = 0, now = Date.now()) {
  if (!/^\d{6}$/.test(code)) return undefined
  const current = Math.floor(now / 30_000)
  const submitted = Buffer.from(code)
  let matchedStep: number | undefined
  for (const step of [current - 1, current, current + 1]) {
    if (step <= after) continue
    const expected = Buffer.from(totp(secret, step))
    if (timingSafeEqual(expected, submitted)) matchedStep = step
  }
  return matchedStep
}

export function hashCode(code: string) {
  return createHash('sha256').update(code).digest('hex')
}

export function createRecoveryCodes(count = 8) {
  return Array.from({ length: count }, () => randomBytes(5).toString('hex'))
}

export type SecondFactorAccount = {
  totpSecret: string | null
  totpStep: number
  totpRecovery: string[]
}

export type SecondFactorMatch =
  | { type: 'totp', step: number }
  | { type: 'recovery', hash: string }

export function matchSecondFactor(account: SecondFactorAccount, submittedCode: string, now = Date.now()): SecondFactorMatch | undefined {
  const code = submittedCode.replace(/\s/g, '').toLowerCase()
  if (account.totpSecret) {
    const step = matchStep(account.totpSecret, code, account.totpStep, now)
    if (step !== undefined) return { type: 'totp', step }
  }
  if (!/^[a-f0-9]{10}$/.test(code)) return undefined
  const hash = hashCode(code)
  return account.totpRecovery.includes(hash) ? { type: 'recovery', hash } : undefined
}

function encryptionKey() {
  const secret = process.env.NUXT_SESSION_PASSWORD || process.env.NUXT_APP_SECRET
  if (!secret) throw new Error('NUXT_SESSION_PASSWORD ou NUXT_APP_SECRET est nécessaire pour protéger les secrets TOTP.')
  return createHash('sha256').update(secret).digest()
}

export function seal(secret: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv)
  const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64')
}

export function unseal(value: string) {
  const sealed = Buffer.from(value, 'base64')
  if (sealed.length < 29) throw new Error('Secret TOTP chiffré invalide.')
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), sealed.subarray(0, 12))
  decipher.setAuthTag(sealed.subarray(12, 28))
  return Buffer.concat([decipher.update(sealed.subarray(28)), decipher.final()]).toString('utf8')
}
