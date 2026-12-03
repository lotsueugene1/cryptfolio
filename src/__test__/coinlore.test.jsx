import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getMarketCoins, getCoinById } from '../services/coinlore'

beforeEach(() => {
  vi.resetAllMocks()
  globalThis.fetch = vi.fn()
})


describe('getMarketCoins', () => {
  it('throws an error when market prices cannot be loaded', async () => {
    fetch.mockResolvedValue({
      ok: false,
    })

    await expect(getMarketCoins()).rejects.toThrow(
      'Prices could not be loaded.'
    )
  })
})


describe('getCoinById', () => {
  it('throws an error when coin details cannot be loaded', async () => {
    fetch.mockResolvedValue({
      ok: false,
    })

    await expect(getCoinById('90')).rejects.toThrow(
      'Coin details could not be loaded.'
    )
  })

  it('throws an error when a coin is not found', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    await expect(getCoinById('99999')).rejects.toThrow(
      'Coin not found.'
    )
  })
})