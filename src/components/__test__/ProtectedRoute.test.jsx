import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProtectedRoute from '../ProtectedRoute.jsx'

const { authState } = vi.hoisted(() => ({
  authState: {
    user: null,
    loading: false,
  },
}))

vi.mock('../../contexts/AuthContext.jsx', () => ({
  useAuth: () => authState,
}))

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={['/portfolio']}>
      <Routes>
        <Route path="/login" element={<div>Login page</div>} />
        <Route
          path="/portfolio"
          element={
            <ProtectedRoute>
              <div>Private portfolio</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    authState.user = null
    authState.loading = false
  })

  it('renders nothing while authentication is loading', () => {
    authState.loading = true

    renderProtectedRoute()

    expect(screen.queryByText('Private portfolio')).not.toBeInTheDocument()
    expect(screen.queryByText('Login page')).not.toBeInTheDocument()
  })

  it('redirects unauthenticated users to login', () => {
    renderProtectedRoute()

    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Private portfolio')).not.toBeInTheDocument()
  })

  it('shows protected content to authenticated users', () => {
    authState.user = {
      id: 1,
      name: 'Demo User',
      email: 'demo@example.com',
    }

    renderProtectedRoute()

    expect(screen.getByText('Private portfolio')).toBeInTheDocument()
  })
})
