import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'

const COST = 16384
const KEY_LENGTH = 64

/**
 * @param {string} password
 * @param {Buffer} salt
 * @returns {Promise<Buffer>}
 */
function deriveKey(password, salt) {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_LENGTH, { N: COST, r: 8, p: 1 }, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
}

/** @param {string} password */
export async function hashAdminPassword(password) {
  const salt = randomBytes(16)
  const key = await deriveKey(password, salt)
  return `scrypt$${COST}$${salt.toString('base64url')}$${key.toString('base64url')}`
}

/**
 * @param {string} password
 * @param {string} encoded
 */
export async function verifyAdminPassword(password, encoded) {
  const [algorithm, costText, saltText, keyText] = encoded.split('$')
  if (algorithm !== 'scrypt' || Number(costText) !== COST || !saltText || !keyText) return false

  const salt = Buffer.from(saltText, 'base64url')
  const expected = Buffer.from(keyText, 'base64url')
  if (salt.length !== 16 || expected.length !== KEY_LENGTH) return false

  const actual = await deriveKey(password, salt)
  return timingSafeEqual(actual, expected)
}
