import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PortfolioProvider from '../../contexts/PortfolioContext.jsx'
import { deleteHolding, getHoldings } from '../../services/holdings.js'
import Portfolio from '../Portfolio.jsx'

vi.mock('../../contexts/AuthContext.jsx', () => {
  const user = {
    id: 1,
    name: 'First User',
    email: 'first@example.com',
  }

  return {
    useAuth: () => ({ user }),
  }
})

vi.mock('../../services/holdings.js', () => ({
  getHoldings: vi.fn(),
  saveHolding: vi.fn(),
  deleteHolding: vi.fn(),
}))

describe('Portfolio', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    getHoldings.mockResolvedValue([
      {
        id: 1,
        coinId: '90',
        name: 'Bitcoin',
        symbol: 'BTC',
        quantity: 2,
        purchasePrice: 50000,
      },
    ])

    deleteHolding.mockResolvedValue()
  })

  it('shows a saved holding and allows it to be removed', async () => {
    render(
      <MemoryRouter>
        <PortfolioProvider>
          <Portfolio />
        </PortfolioProvider>
      </MemoryRouter>,
    )

    expect(
      await screen.findByRole('link', { name: 'Bitcoin (BTC)' }),
    ).toHaveAttribute('href', '/coins/90')

    expect(screen.getByText('$100,000.00')).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Bitcoin from portfolio' }),
    )

    await waitFor(() => {
      expect(deleteHolding).toHaveBeenCalledWith(1)
    })

    expect(
      screen.getByText('No assets in your portfolio.'),
    ).toBeInTheDocument()
  })
})