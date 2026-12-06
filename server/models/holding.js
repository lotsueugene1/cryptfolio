import db from '../db.js'

export async function findHoldingsByUser(userId) {
  const result = await db.execute({
    sql: `
      SELECT
        id,
        coin_id AS "coinId",
        name,
        symbol,
        quantity,
        purchase_price AS "purchasePrice",
        created_at AS "createdAt"
      FROM holdings
      WHERE user_id = ?
      ORDER BY created_at DESC, id DESC
    `,
    args: [userId],
  })

  return result.rows
}

async function findHoldingById(userId, holdingId) {
  const result = await db.execute({
    sql: `
      SELECT
        id,
        coin_id AS "coinId",
        name,
        symbol,
        quantity,
        purchase_price AS "purchasePrice",
        created_at AS "createdAt"
      FROM holdings
      WHERE id = ? AND user_id = ?
    `,
    args: [holdingId, userId],
  })

  return result.rows[0] ?? null
}

export async function createHolding(userId, holding) {
  const result = await db.execute({
    sql: `
      INSERT INTO holdings (
        user_id,
        coin_id,
        name,
        symbol,
        quantity,
        purchase_price
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    args: [
      userId,
      holding.coinId,
      holding.name,
      holding.symbol,
      holding.quantity,
      holding.purchasePrice,
    ],
  })

  return findHoldingById(
    userId,
    Number(result.lastInsertRowid)
  )
}

export async function removeHolding(userId, holdingId) {
  const result = await db.execute({
    sql: `
      DELETE FROM holdings
      WHERE id = ? AND user_id = ?
    `,
    args: [holdingId, userId],
  })

  return result.rowsAffected > 0
}