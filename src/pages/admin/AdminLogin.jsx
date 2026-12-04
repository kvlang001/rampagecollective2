import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import ErrorNotice from '../../components/admin/ErrorNotice'
import { describeError } from '../../lib/getErrorMessage'

const UNAUTHORIZED_MESSAGE = "This account isn't authorized for the admin area."

function AdminLoginPage() {
  const { user, isAdmin, loading, signIn, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(
    location.state?.unauthorized ? UNAUTHORIZED_MESSAGE : '',
  )
  const [localRouteError, setLocalRouteError] = useState(null)
  const routeError = location.state?.errorMessage
    ? {
      message: location.state.errorMessage,
      details: location.state.errorDetails ?? '',
    }
    : localRouteError
  const handlingUnauthorized = useRef(false)

  useEffect(() => {
    if (!user) {
      handlingUnauthorized.current = false
      return
    }

    if (loading) {
      return
    }

    if (isAdmin) {
      const requestedPath = location.state?.from
      const destination = requestedPath?.pathname
        ? `${requestedPath.pathname}${requestedPath.search ?? ''}${requestedPath.hash ?? ''}`
        : '/admin'
      navigate(destination, { replace: true })
      return
    }

    if (handlingUnauthorized.current) {
      return
    }

    handlingUnauthorized.current = true
    signOut().then((result) => {
      const signOutError = result?.error
      if (signOutError) {
        setLocalRouteError(describeError(signOutError, 'Signing out'))
      }
    }).catch((signOutError) => {
      setLocalRouteError(describeError(signOutError, 'Signing out'))
    }).finally(() => {
      if (!location.state?.errorMessage) setError(UNAUTHORIZED_MESSAGE)
      setSubmitting(false)
    })
  }, [isAdmin, loading, location.state, navigate, signOut, user])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLocalRouteError(null)
    if (location.state?.errorMessage) {
      navigate(location.pathname, {
        replace: true,
        state: { ...location.state, errorMessage: null, errorDetails: null },
      })
    }
    setSubmitting(true)

    try {
      const { error: signInError } = await signIn(email, password)
      if (signInError) {
        if (/supabase is not configured|missing supabase environment/i.test(signInError.message ?? '')) {
          setLocalRouteError(describeError(signInError, 'Signing in'))
        } else {
          setError('Email or password is incorrect.')
        }
        setSubmitting(false)
      }
    } catch {
      setError('Email or password is incorrect.')
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bone px-4 py-10 text-charcoal">
      <section className="w-full max-w-md border border-charcoal/15 bg-white p-6 sm:p-10">
        <h1 className="mb-8 text-3xl font-bold">Admin sign in</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-sm font-medium">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-12 w-full border border-charcoal/20 px-3 text-base focus:border-charcoal focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-2 block text-sm font-medium">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-12 w-full border border-charcoal/20 px-3 text-base focus:border-charcoal focus:outline-none"
            />
          </div>
          {routeError ? (
            <ErrorNotice error={routeError} />
          ) : error && (
            <p role="alert" className="text-sm text-charcoal">{error}</p>
          )}
          <button
            type="submit"
            disabled={submitting || loading}
            className="h-12 w-full bg-charcoal px-5 text-sm font-medium uppercase tracking-[0.18em] text-bone disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default AdminLoginPage
