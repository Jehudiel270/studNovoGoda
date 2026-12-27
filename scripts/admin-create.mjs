import postgres from 'postgres'
import { hashAdminPassword } from '../server/utils/password.mjs'
import { readLocalEnv } from './env.mjs'

const env = await readLocalEnv()
const email = env.ADMIN_EMAIL?.trim().toLowerCase()
const password = env.ADMIN_PASSWORD

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('Set a valid ADMIN_EMAIL in .env.')
}
if (!password || password.length < 12) {
  throw new Error('Set an ADMIN_PASSWORD of at least 12 characters in .env.')
}
if (!env.DATABASE_URL) throw new Error('DATABASE_URL is missing from .env.')

const sql = postgres(env.DATABASE_URL, { max: 1, connect_timeout: 15 })

try {
  const [existing] = await sql`SELECT id FROM admin_users WHERE email = ${email} LIMIT 1`
  if (existing) throw new Error('A configured admin already exists; this bootstrap command will not overwrite it.')

  const passwordHash = await hashAdminPassword(password)
  await sql`
    INSERT INTO admin_users (email, display_name, password_hash, role)
    VALUES (${email}, 'Administrateur', ${passwordHash}, 'super_admin')
  `
  console.log('Super-admin account created from local configuration.')
} catch (error) {
  if (error instanceof Error && error.message.startsWith('A configured admin')) throw error
  const code = error && typeof error === 'object' && 'code' in error ? error.code : 'admin-bootstrap-error'
  console.error(`Super-admin creation failed (${code}). Connection details were not printed.`)
  process.exitCode = 1
} finally {
  await sql.end({ timeout: 2 })
}
