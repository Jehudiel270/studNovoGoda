import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import postgres from 'postgres'
import { readLocalEnv } from './env.mjs'

const migrationDirectory = fileURLToPath(new URL('../drizzle/', import.meta.url))
const env = await readLocalEnv()
if (!env.DATABASE_URL) throw new Error('DATABASE_URL is missing from .env.')

const sql = postgres(env.DATABASE_URL, { max: 1, connect_timeout: 15 })

try {
  await sql`
    CREATE TABLE IF NOT EXISTS studio_schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `

  const files = (await readdir(migrationDirectory))
    .filter(file => /^\d+_[a-z0-9_-]+\.sql$/.test(file))
    .sort()

  for (const file of files) {
    const [applied] = await sql`SELECT 1 FROM studio_schema_migrations WHERE name = ${file}`
    if (applied) continue

    const contents = await readFile(new URL(`../drizzle/${file}`, import.meta.url), 'utf8')
    const statements = contents.split(/;\s*(?:\r?\n|$)/).map(statement => statement.trim()).filter(Boolean)

    await sql.begin(async transaction => {
      for (const statement of statements) {
        await transaction.unsafe(statement)
      }
      await transaction`INSERT INTO studio_schema_migrations (name) VALUES (${file})`
    })
    console.log(`Applied database migration: ${file}`)
  }

  if (files.length === 0) console.log('No database migrations were found.')
} catch (error) {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : 'migration-error'
  console.error(`Database migration failed (${code}). Connection details were not printed.`)
  process.exitCode = 1
} finally {
  await sql.end({ timeout: 2 })
}
