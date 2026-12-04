import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { describeError } from '../lib/getErrorMessage'

function ProtectedAdminRoute({ children }) {
  const { user, isAdmin, loading, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const unauthorizedHandled = useRef(false)

  useEffect(() => {
    if (loading || isAdmin) {
      return
    }

    if (!user) {
      navigate('/admin/login', {
        replace: true,
        state: { unauthorized: unauthorizedHandled.current, from: location },
      })
      return
    }

    if (unauthorizedHandled.current) {
      return
    }

    unauthorizedHandled.current = true
    let signOutError = null
    signOut().then((result) => {
      signOutError = result?.error ?? null
    }).catch((error) => {
      signOutError = error
    }).finally(() => {
      const description = signOutError ? describeError(signOutError, 'Signing out') : null
      navigate('/admin/login', {
        replace: true,
        state: {
          unauthorized: !description,
          from: location,
          errorMessage: description?.message,
          errorDetails: description?.details,
        },
      })
    })
  }, [isAdmin, loading, location, navigate, signOut, user])

  if (!loading && user && isAdmin) return children
  return (
    <div className="flex min-h-screen items-center justify-center bg-bone px-4 text-charcoal">
      Checking access...
    </div>
  )
}

export default ProtectedAdminRoute
