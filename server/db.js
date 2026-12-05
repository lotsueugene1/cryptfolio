import Database from 'better-sqlite3'
import { fileURLToPath } from 'node:url'

const databasePath = fileURLToPath(
  new URL('./cryptfolio.db', import.meta.url)
)

const db = new Database(databasePath)

db.pragma('foreign_keys = ON')
db.pragma('journal_mode = WAL')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

export default db