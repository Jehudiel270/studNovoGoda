import postgres from 'postgres'
import { readLocalEnv } from './env.mjs'

const [emailArgument, confirmation] = process.argv.slice(2)
const email = emailArgument?.trim().toLowerCase()
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || confirmation !== '--confirm') {
  throw new Error('Usage: pnpm admin:reset-totp -- <email> --confirm')
}

const env = await readLocalEnv()
if (!env.DATABASE_URL) throw new Error('DATABASE_URL is missing from .env.')

const sql = postgres(env.DATABASE_URL, { max: 1, connect_timeout: 15 })
try {
  const result = await sql`
    UPDATE admin_users
    SET totp_secret = NULL,
        totp_pending = NULL,
        totp_pending_expires_at = NULL,
        totp_step = 0,
        totp_recovery = '[]'::jsonb,
        updated_at = now()
    WHERE email = ${email}
    RETURNING id
  `
  if (!result.length) {
    console.log('No administrator account matched the supplied email.')
  } else {
    console.log('TOTP credentials were reset. Sign in with the account password and configure 2FA again.')
  }
} catch (error) {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : 'totp-reset-error'
  console.error(`TOTP reset failed (${code}). Connection details were not printed.`)
  process.exitCode = 1
} finally {
  await sql.end({ timeout: 2 })
}
