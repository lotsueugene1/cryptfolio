import 'dotenv/config'
import { createClient } from '@libsql/client'
import { fileURLToPath } from 'node:url'

const localDatabasePath = fileURLToPath(
  new URL('./cryptfolio.db', import.meta.url)
)

const db = createClient({
  url: process.env.TURSO_DATABASE_URL || `file:${localDatabasePath}`,
  authToken: process.env.TURSO_AUTH_TOKEN,
})

export async function initializeDatabase() {
  await db.batch([
    `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `,
    `
      CREATE TABLE IF NOT EXISTS holdings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        coin_id TEXT NOT NULL,
        name TEXT NOT NULL,
        symbol TEXT NOT NULL,
        quantity REAL NOT NULL CHECK (quantity > 0),
        purchase_price REAL NOT NULL CHECK (purchase_price >= 0),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE
      )
    `,
  ], 'write')
}

export default db