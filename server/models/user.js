import db from '../db.js'

export async function createUser({ name, email, passwordHash }) {
  const result = await db.execute({
    sql: `
      INSERT INTO users (name, email, password_hash)
      VALUES (?, ?, ?)
    `,
    args: [
      name.trim(),
      email.trim().toLowerCase(),
      passwordHash,
    ],
  })

  return findUserById(Number(result.lastInsertRowid))
}

export async function findUserByEmail(email) {
  const result = await db.execute({
    sql: `
      SELECT *
      FROM users
      WHERE email = ?
    `,
    args: [email.trim().toLowerCase()],
  })

  return result.rows[0] ?? null
}

export async function findUserById(id) {
  const result = await db.execute({
    sql: `
      SELECT id, name, email, created_at
      FROM users
      WHERE id = ?
    `,
    args: [id],
  })

  return result.rows[0] ?? null
}