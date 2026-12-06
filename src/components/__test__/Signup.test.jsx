import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Signup from '../Signup.jsx'

const { registerMock } = vi.hoisted(() => ({
  registerMock: vi.fn(),
}))

vi.mock('../../contexts/AuthContext.jsx', () => ({
  useAuth: () => ({ register: registerMock }),
}))

function renderSignup() {
  return render(
    <MemoryRouter initialEntries={['/signup']}>
      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<div>Dashboard page</div>} />
      </Routes>
    </MemoryRouter>
  )
}

function fillSignupForm({ confirmation = 'demopass123' } = {}) {
  fireEvent.change(screen.getByLabelText('Name'), {
    target: { value: 'Demo User' },
  })
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'demo@example.com' },
  })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'demopass123' },
  })
  fireEvent.change(screen.getByLabelText('Confirm password'), {
    target: { value: confirmation },
  })
}

describe('Signup', () => {
  beforeEach(() => {
    registerMock.mockReset()
  })

  it('rejects mismatched passwords before registration', () => {
    renderSignup()
    fillSignupForm({ confirmation: 'different-password' })

    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match')
    expect(registerMock).not.toHaveBeenCalled()
  })

  it('shows registration errors returned by the API', async () => {
    registerMock.mockRejectedValue(
      new Error('An account with this email already exists')
    )

    renderSignup()
    fillSignupForm()
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An account with this email already exists'
    )
  })

  it('registers the user and opens the dashboard', async () => {
    registerMock.mockResolvedValue({
      id: 1,
      name: 'Demo User',
      email: 'demo@example.com',
    })

    renderSignup()
    fillSignupForm()
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith({
        name: 'Demo User',
        email: 'demo@example.com',
        password: 'demopass123',
      })
    })

    expect(await screen.findByText('Dashboard page')).toBeInTheDocument()
  })
})
