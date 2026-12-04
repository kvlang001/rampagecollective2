import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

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
    signOut().finally(() => {
      navigate('/admin/login', {
        replace: true,
        state: { unauthorized: true, from: location },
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
