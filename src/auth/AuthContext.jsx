import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

const reportAdminAuthError = (error, context) => {
  if (!window.location.pathname.startsWith('/admin')) return
  window.dispatchEvent(new CustomEvent('admin:error', {
    detail: { error, context },
  }))
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(Boolean(supabase))
  const [adminCheckedUserId, setAdminCheckedUserId] = useState(null)
  const [adminLookupResult, setAdminLookupResult] = useState(false)
  const [error, setError] = useState(!supabase)
  const user = session?.user ?? null
  const userId = user?.id ?? null
  const loading = sessionLoading || Boolean(userId && adminCheckedUserId !== userId)
  const isAdmin = Boolean(userId && adminCheckedUserId === userId && adminLookupResult)

  useEffect(() => {
    if (!supabase) {
      return undefined
    }

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) {
          return
        }

        if (sessionError) {
          setError(true)
          reportAdminAuthError(sessionError, 'Checking your session')
        }

        setSession(data?.session ?? null)
        setSessionLoading(false)
      })
      .catch((sessionError) => {
        if (active) {
          setError(true)
          reportAdminAuthError(sessionError, 'Checking your session')
          setSession(null)
          setSessionLoading(false)
        }
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!userId) {
      let active = true
      Promise.resolve().then(() => {
        if (active) {
          setAdminLookupResult(false)
          setAdminCheckedUserId(null)
        }
      })
      return () => {
        active = false
      }
    }

    if (!supabase) {
      let active = true
      Promise.resolve().then(() => {
        if (active) {
          setAdminLookupResult(false)
          setAdminCheckedUserId(userId)
        }
      })
      return () => {
        active = false
      }
    }

    let active = true

    supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error: lookupError }) => {
        if (!active) {
          return
        }

        if (lookupError) {
          reportAdminAuthError(lookupError, 'Checking admin access')
          setError(true)
          setAdminLookupResult(false)
          return
        }

        setAdminLookupResult(data?.role === 'admin')
      })
      .catch((lookupError) => {
        if (active) {
          reportAdminAuthError(lookupError, 'Checking admin access')
          setError(true)
          setAdminLookupResult(false)
        }
      })
      .finally(() => {
        if (active) {
          setAdminCheckedUserId(userId)
        }
      })

    return () => {
      active = false
    }
  }, [userId])

  const signIn = useCallback(async (email, password) => {
    if (!supabase) {
      return { error: new Error('Supabase is not configured.') }
    }
    try {
      return await supabase.auth.signInWithPassword({ email, password })
    } catch (signInError) {
      return { error: signInError }
    }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) {
      return { error: new Error('Supabase is not configured.') }
    }
    try {
      return await supabase.auth.signOut()
    } catch (signOutError) {
      return { error: signOutError }
    }
  }, [])

  const value = useMemo(() => ({
    session,
    user,
    isAdmin,
    loading,
    error,
    signIn,
    signOut,
  }), [session, user, isAdmin, loading, error, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
