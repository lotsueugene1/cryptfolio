import { Router } from 'express'
import { requireAuth } from '../middleware/require-auth.js'
import {
  createHolding,
  findHoldingsByUser,
  removeHolding,
} from '../models/holding.js'

const router = Router()

router.use(requireAuth)

router.get('/', async (request, response) => {
  const holdings = await findHoldingsByUser(request.userId)
  return response.json({ holdings })
})

router.post('/', async (request, response) => {
  const {
    coinId,
    name,
    symbol,
    quantity,
    purchasePrice,
  } = request.body

  const normalizedCoinId = String(coinId ?? '').trim()
  const normalizedName =
    typeof name === 'string' ? name.trim() : ''
  const normalizedSymbol =
    typeof symbol === 'string' ? symbol.trim() : ''
  const normalizedQuantity = Number(quantity)
  const normalizedPrice = Number(purchasePrice)

  if (
    !normalizedCoinId ||
    !normalizedName ||
    !normalizedSymbol ||
    !Number.isFinite(normalizedQuantity) ||
    normalizedQuantity <= 0 ||
    !Number.isFinite(normalizedPrice) ||
    normalizedPrice < 0
  ) {
    return response.status(400).json({
      message: 'Invalid holding information',
    })
  }

  const holding = await createHolding(request.userId, {
    coinId: normalizedCoinId,
    name: normalizedName,
    symbol: normalizedSymbol,
    quantity: normalizedQuantity,
    purchasePrice: normalizedPrice,
  })

  return response.status(201).json({ holding })
})

router.delete('/:holdingId', async (request, response) => {
  const holdingId = Number(request.params.holdingId)

  if (!Number.isInteger(holdingId) || holdingId <= 0) {
    return response.status(400).json({
      message: 'Invalid holding ID',
    })
  }

  const removed = await removeHolding(request.userId, holdingId)

  if (!removed) {
    return response.status(404).json({
      message: 'Holding not found',
    })
  }

  return response.status(204).send()
})

export default router