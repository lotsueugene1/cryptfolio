import db from '../db.js'

const insertUser = db.prepare(`
  INSERT INTO users (name, email, password_hash)
  VALUES (?, ?, ?)
`)

const selectUserByEmail = db.prepare(`
  SELECT *
  FROM users
  WHERE email = ?
`)

const selectUserById = db.prepare(`
  SELECT id, name, email, created_at
  FROM users
  WHERE id = ?
`)

export function createUser({ name, email, passwordHash }) {
  const result = insertUser.run(
    name.trim(),
    email.trim().toLowerCase(),
    passwordHash
  )

  return findUserById(result.lastInsertRowid)
}

export function findUserByEmail(email) {
  return selectUserByEmail.get(email.trim().toLowerCase())
}

export function findUserById(id) {
  return selectUserById.get(id)
}