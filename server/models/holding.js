import db from '../db.js'

const selectByUser = db.prepare(`
  SELECT
    id,
    coin_id AS coinId,
    name,
    symbol,
    quantity,
    purchase_price AS purchasePrice,
    created_at AS createdAt
  FROM holdings
  WHERE user_id = ?
  ORDER BY created_at DESC, id DESC
`)

const selectById = db.prepare(`
  SELECT
    id,
    coin_id AS coinId,
    name,
    symbol,
    quantity,
    purchase_price AS purchasePrice,
    created_at AS createdAt
  FROM holdings
  WHERE id = ? AND user_id = ?
`)

const insertHolding = db.prepare(`
  INSERT INTO holdings (
    user_id,
    coin_id,
    name,
    symbol,
    quantity,
    purchase_price
  )
  VALUES (?, ?, ?, ?, ?, ?)
`)

const deleteHolding = db.prepare(`
  DELETE FROM holdings
  WHERE id = ? AND user_id = ?
`)

export function findHoldingsByUser(userId) {
  return selectByUser.all(userId)
}

export function createHolding(userId, holding) {
  const result = insertHolding.run(
    userId,
    holding.coinId,
    holding.name,
    holding.symbol,
    holding.quantity,
    holding.purchasePrice
  )

  return selectById.get(result.lastInsertRowid, userId)
}

export function removeHolding(userId, holdingId) {
  const result = deleteHolding.run(holdingId, userId)
  return result.changes > 0
}