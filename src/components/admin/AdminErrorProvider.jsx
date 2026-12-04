import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import ErrorNotice from './ErrorNotice'
import { describeError, isExpiredSessionError } from '../../lib/getErrorMessage'

const AdminErrorContext = createContext(null)
let nextToastId = 0

export function AdminErrorProvider({ children }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [toasts, setToasts] = useState([])
  const [globalErrors, setGlobalErrors] = useState([])
  const timers = useRef(new Map())

  const dismissToast = useCallback((id) => {
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer)
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showSuccess = useCallback((message) => {
    const id = ++nextToastId
    setToasts((current) => [...current, { id, kind: 'success', message }])
    timers.current.set(id, window.setTimeout(() => dismissToast(id), 4000))
  }, [dismissToast])

  const handleExpiredSession = useCallback(async (description) => {
    let signOutDetails = ''
    try {
      const { error } = await signOut()
      if (error) {
        signOutDetails = describeError(error, 'Signing out').details
      }
    } catch (error) {
      signOutDetails = describeError(error, 'Signing out').details
    }
    navigate('/admin/login', {
      replace: true,
      state: {
        errorMessage: description.message,
        errorDetails: signOutDetails
          ? `${description.details} · ${signOutDetails}`
          : description.details,
      },
    })
  }, [navigate, signOut])

  const showError = useCallback((error, context, rollbackMessage = '') => {
    const description = describeError(error, context)
    if (rollbackMessage) {
      description.message = `${description.message} ${rollbackMessage}`
    }
    if (isExpiredSessionError(error)) {
      void handleExpiredSession(description)
      return description
    }

    const id = ++nextToastId
    setToasts((current) => [...current, { id, kind: 'error', error: description }])
    return description
  }, [handleExpiredSession])

  const dismissGlobalError = useCallback((index) => {
    setGlobalErrors((current) => current.filter((_, itemIndex) => itemIndex !== index))
  }, [])

  useEffect(() => {
    const onUnhandledRejection = (event) => {
      const reason = event.reason
      if (isExpiredSessionError(reason)) {
        void handleExpiredSession(describeError(reason, 'Admin request'))
        return
      }
      setGlobalErrors((current) => [...current, describeError(reason, 'Unexpected admin error')])
    }
    const onWindowError = (event) => {
      const error = event.error ?? new Error(event.message || 'Unknown window error')
      if (isExpiredSessionError(error)) {
        void handleExpiredSession(describeError(error, 'Admin request'))
        return
      }
      setGlobalErrors((current) => [...current, describeError(error, 'Unexpected admin error')])
    }
    const onAdminError = (event) => {
      const { error, context } = event.detail ?? {}
      const description = describeError(error, context || 'Admin request')
      if (isExpiredSessionError(error)) {
        if (context === 'Signing out') {
          navigate('/admin/login', {
            replace: true,
            state: { errorMessage: description.message, errorDetails: description.details },
          })
          return
        }
        void handleExpiredSession(description)
        return
      }
      if (context === 'Signing out') {
        navigate('/admin/login', {
          replace: true,
          state: { errorMessage: description.message, errorDetails: description.details },
        })
        return
      }
      setGlobalErrors((current) => [...current, description])
    }

    window.addEventListener('unhandledrejection', onUnhandledRejection)
    window.addEventListener('error', onWindowError)
    window.addEventListener('admin:error', onAdminError)
    return () => {
      window.removeEventListener('unhandledrejection', onUnhandledRejection)
      window.removeEventListener('error', onWindowError)
      window.removeEventListener('admin:error', onAdminError)
    }
  }, [handleExpiredSession, navigate])

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current.clear()
  }, [])

  const value = { showError, showSuccess, handleExpiredSession }

  return (
    <AdminErrorContext.Provider value={value}>
      {children}
      <div className="fixed inset-x-4 bottom-4 z-[100] mx-auto flex max-w-xl flex-col gap-3" aria-live="polite">
        {globalErrors.map((error, index) => (
          <ErrorNotice
            key={`global-${index}`}
            error={error}
            onDismiss={() => dismissGlobalError(index)}
            className="shadow-lg"
          />
        ))}
        {toasts.map((toast) => (
          toast.kind === 'error' ? (
            <ErrorNotice
              key={toast.id}
              error={toast.error}
              onDismiss={() => dismissToast(toast.id)}
              className="shadow-lg"
            />
          ) : (
            <div
              key={toast.id}
              role="status"
              className="flex min-h-14 items-center justify-between gap-3 border border-charcoal/20 bg-white p-4 text-sm text-charcoal shadow-lg"
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="inline-flex min-h-11 shrink-0 items-center px-2 underline underline-offset-2"
              >
                Dismiss
              </button>
            </div>
          )
        ))}
      </div>
    </AdminErrorContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminErrors() {
  const context = useContext(AdminErrorContext)
  if (!context) throw new Error('useAdminErrors must be used within AdminErrorProvider.')
  return context
}

export default AdminErrorProvider
