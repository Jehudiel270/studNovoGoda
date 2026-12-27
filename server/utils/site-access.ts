import { createHmac, timingSafeEqual } from 'node:crypto'
import { getCookie, getRequestURL, setCookie, type H3Event } from 'h3'

const ACCESS_TTL_SECONDS = 12 * 60 * 60

function accessCookieName(code: string) {
  return `studio_site_${code}`
}

function accessSignature(code: string, expiresAt: string, secret: string) {
  return createHmac('sha256', secret).update(`${code}:${expiresAt}`).digest('base64url')
}

function getSecret(event: H3Event) {
  const secret = useRuntimeConfig(event).appSecret
  if (typeof secret !== 'string' || secret.length < 32) {
    throw createError({ statusCode: 503, statusMessage: 'La protection des sites n’est pas configurée.' })
  }
  return secret
}

export function hasSiteAccess(event: H3Event, code: string) {
  const token = getCookie(event, accessCookieName(code))
  if (!token) return false

  const [expiresAt, signature, extra] = token.split('.')
  if (!expiresAt || !signature || extra || !/^\d+$/.test(expiresAt)) return false
  if (Number(expiresAt) <= Math.floor(Date.now() / 1000)) return false

  const expected = accessSignature(code, expiresAt, getSecret(event))
  const actualBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer)
}

export function grantSiteAccess(event: H3Event, code: string) {
  const expiresAt = String(Math.floor(Date.now() / 1000) + ACCESS_TTL_SECONDS)
  const signature = accessSignature(code, expiresAt, getSecret(event))
  const isSecure = getRequestURL(event).protocol === 'https:'

  setCookie(event, accessCookieName(code), `${expiresAt}.${signature}`, {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax',
    path: `/api/public/sites/${code}`,
    maxAge: ACCESS_TTL_SECONDS
  })
}
