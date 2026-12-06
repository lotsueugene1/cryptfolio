import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Login from '../Login.jsx'

const { loginMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
}))

vi.mock('../../contexts/AuthContext.jsx', () => ({
  useAuth: () => ({ login: loginMock }),
}))

function renderLogin(initialEntry = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<div>Dashboard page</div>} />
        <Route path="/portfolio" element={<div>Portfolio page</div>} />
      </Routes>
    </MemoryRouter>
  )
}

function fillLoginForm() {
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'demo@example.com' },
  })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'demopass123' },
  })
}

describe('Login', () => {
  beforeEach(() => {
    loginMock.mockReset()
  })

  it('shows rejected credential errors', async () => {
    loginMock.mockRejectedValue(new Error('Invalid email or password'))

    renderLogin()
    fillLoginForm()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password'
    )
  })

  it('signs in and returns to the originally requested page', async () => {
    loginMock.mockResolvedValue({
      id: 1,
      name: 'Demo User',
      email: 'demo@example.com',
    })

    renderLogin({
      pathname: '/login',
      state: { from: { pathname: '/portfolio' } },
    })
    fillLoginForm()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        email: 'demo@example.com',
        password: 'demopass123',
      })
    })

    expect(await screen.findByText('Portfolio page')).toBeInTheDocument()
  })
})
