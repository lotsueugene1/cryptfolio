import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from '../contexts/AuthContext.jsx'

const demoUser = {
  id: 1,
  name: 'Demo User',
  email: 'demo@example.com',
}

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(data),
  }
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('restores the current user when a session exists', async () => {
    fetch.mockResolvedValue(jsonResponse({ user: demoUser }))

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.user).toEqual(demoUser)
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/me$/),
      expect.objectContaining({ credentials: 'include' })
    )
  })

  it('registers a user and logs them in automatically', async () => {
    fetch
      .mockResolvedValueOnce(
        jsonResponse({ message: 'Authentication required' }, 401)
      )
      .mockResolvedValueOnce(jsonResponse({ user: demoUser }, 201))
      .mockResolvedValueOnce(jsonResponse({ user: demoUser }))

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    await act(async () => {
      await result.current.register({
        name: 'Demo User',
        email: 'demo@example.com',
        password: 'demopass123',
      })
    })

    expect(result.current.user).toEqual(demoUser)
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringMatching(/\/api\/auth\/register$/),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      })
    )
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      expect.stringMatching(/\/api\/auth\/login$/),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      })
    )
  })

  it('clears the current user after logout', async () => {
    fetch
      .mockResolvedValueOnce(jsonResponse({ user: demoUser }))
      .mockResolvedValueOnce({ ok: true, status: 204 })

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })

    await waitFor(() => {
      expect(result.current.user).toEqual(demoUser)
    })

    await act(async () => {
      await result.current.logout()
    })

    expect(result.current.user).toBeNull()
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/api\/auth\/logout$/),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      })
    )
  })
})
