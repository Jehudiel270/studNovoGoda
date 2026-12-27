import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from '../database/schema'

let client: ReturnType<typeof postgres> | undefined

export function getDatabase() {
  const config = useRuntimeConfig()
  if (!config.databaseUrl) {
    throw createError({ statusCode: 503, statusMessage: 'La base de données n’est pas configurée.' })
  }

  client ??= postgres(config.databaseUrl, {
    max: 10,
    connect_timeout: 10,
    idle_timeout: 20
  })

  return drizzle(client, { schema })
}
