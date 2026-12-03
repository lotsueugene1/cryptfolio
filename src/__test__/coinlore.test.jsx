import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getMarketCoins, getCoinById } from '../services/coinlore'

beforeEach(() => {
  vi.resetAllMocks()
  globalThis.fetch = vi.fn()
})


it('throws an error when market prices cannot be loaded', async () => {
  fetch.mockResolvedValue({
    ok: false,
  })

  await expect(getMarketCoins()).rejects.toThrow(
    'Prices could not be loaded.'
  )
})