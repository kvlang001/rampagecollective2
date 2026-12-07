// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const { mockSupabase } = vi.hoisted(() => ({
  mockSupabase: {
    auth: {
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
      getSession: vi.fn(),
    },
    from: vi.fn(),
  },
}))

vi.mock('../lib/supabase', () => ({ supabase: mockSupabase }))

import { AuthProvider, useAuth } from './AuthContext'

function AuthStatus() {
  const { isAdmin, loading } = useAuth()
  return <p>{loading ? 'Loading' : isAdmin ? 'Admin' : 'Not admin'}</p>
}

describe('AuthProvider', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('grants admin access when the signed-in user profile has the admin role', async () => {
    const profileQuery = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({
        data: { role: 'admin' },
        error: null,
      }),
    }
    mockSupabase.from.mockReturnValue(profileQuery)
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: { user: { id: 'user-1' } } },
      error: null,
    })

    render(
      <AuthProvider>
        <AuthStatus />
      </AuthProvider>,
    )

    expect(await screen.findByText('Admin')).toBeTruthy()
    expect(mockSupabase.from).toHaveBeenCalledWith('profiles')
    expect(profileQuery.select).toHaveBeenCalledWith('role')
    expect(profileQuery.eq).toHaveBeenCalledWith('id', 'user-1')
  })
})
