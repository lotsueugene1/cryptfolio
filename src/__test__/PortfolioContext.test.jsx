import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import PortfolioProvider, { usePortfolio } from '../contexts/PortfolioContext'

beforeEach(() => {
  localStorage.clear()
})

const coin = {
  id: '90',
  name: 'Bitcoin',
  symbol: 'BTC',
  price: 95000,
}

describe('PortfolioContext', () => {
  it('starts with empty holdings', () => {
    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    expect(result.current.holdings).toEqual([])
  })

  it('adds a holding to the portfolio', () => {
    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    act(() => {
      result.current.addHolding(coin, 2)
    })

    expect(result.current.holdings).toEqual([
      {
        coinId: '90',
        name: 'Bitcoin',
        symbol: 'BTC',
        quantity: 2,
        purchasePrice: 95000,
      },
    ])
  })

  it('removes a holding from the portfolio', () => {
    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    act(() => {
      result.current.addHolding(coin, 2)
    })

    act(() => {
      result.current.removeHolding(0)
    })

    expect(result.current.holdings).toEqual([])
  })

  it('converts quantity from a string to a number', () => {
    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    act(() => {
      result.current.addHolding(coin, '2.5')
    })

    expect(result.current.holdings[0].quantity).toBe(2.5)
  })

  it('saves holdings to localStorage', () => {
    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    act(() => {
      result.current.addHolding(coin, 2)
    })

    const savedHoldings = JSON.parse(
      localStorage.getItem('cryptfolio-holdings')
    )

    expect(savedHoldings).toEqual(result.current.holdings)
  })

  it('restores previously saved holdings', () => {
    const savedHoldings = [
      {
        coinId: '90',
        name: 'Bitcoin',
        symbol: 'BTC',
        quantity: 2,
        purchasePrice: 95000,
      },
    ]

    localStorage.setItem(
      'cryptfolio-holdings',
      JSON.stringify(savedHoldings)
    )

    const { result } = renderHook(() => usePortfolio(), {
      wrapper: PortfolioProvider,
    })

    expect(result.current.holdings).toEqual(savedHoldings)
  })
})