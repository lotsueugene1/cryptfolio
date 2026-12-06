import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import PortfolioProvider, { usePortfolio } from '../contexts/PortfolioContext'
import { deleteHolding, getHoldings, saveHolding } from '../services/holdings.js'

vi.mock('../contexts/AuthContext.jsx', () => {
  const user = {
    id: 1,
    name: 'First User',
    email: 'first@example.com',
  }

  return {
    useAuth: () => ({ user }),
  }
})

vi.mock('../services/holdings.js', () => ({
  getHoldings: vi.fn(),
  saveHolding: vi.fn(),
  deleteHolding: vi.fn(),
}))

beforeEach(() => {
  vi.clearAllMocks()
  getHoldings.mockResolvedValue([])
})

const coin = {
  id: '90',
  name: 'Bitcoin',
  symbol: 'BTC',
  price: 95000,
}

const savedHolding = {
  id: 1,
  coinId: '90',
  name: 'Bitcoin',
  symbol: 'BTC',
  quantity: 2,
  purchasePrice: 95000,
}

describe('PortfolioContext', () => {
  it('starts with empty holdings', async () => {
    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    await waitFor(() => {
      expect(getHoldings).toHaveBeenCalledOnce()
    })

    expect(result.current.holdings).toEqual([])
  })

  it('loads saved holdings', async () => {
    getHoldings.mockResolvedValue([savedHolding])

    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    await waitFor(() => {
      expect(result.current.holdings).toEqual([savedHolding])
    })
  })

  it('adds a holding to the portfolio', async () => {
    saveHolding.mockResolvedValue(savedHolding)

    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    await act(async () => {
      await result.current.addHolding(coin, 2)
    })

    expect(saveHolding).toHaveBeenCalledWith(coin, 2)
    expect(result.current.holdings).toEqual([savedHolding])
  })

  it('removes a holding from the portfolio', async () => {
    getHoldings.mockResolvedValue([savedHolding])
    deleteHolding.mockResolvedValue()

    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    await waitFor(() => {
      expect(result.current.holdings).toEqual([savedHolding])
    })

    await act(async () => {
      await result.current.removeHolding(savedHolding.id)
    })

    expect(deleteHolding).toHaveBeenCalledWith(savedHolding.id)
    expect(result.current.holdings).toEqual([])
  })
})