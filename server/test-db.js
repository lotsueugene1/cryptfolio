import db from './db.js'

const usersTable = db.prepare(`
  SELECT name
  FROM sqlite_master
  WHERE type = 'table' AND name = 'users'
`).get()

if (!usersTable) {
  throw new Error('The users table was not created')
}

console.log('SQLite connected. The users table is ready.')

db.close()