import { useState } from 'react'

function ErrorNotice({ error, onDismiss, className = '' }) {
  const [copyStatus, setCopyStatus] = useState('')
  if (!error) return null

  const message = typeof error === 'string' ? error : error.message
  const details = typeof error === 'string' ? '' : error.details

  const copyDetails = async () => {
    if (!details) return

    try {
      await navigator.clipboard.writeText(details)
      setCopyStatus('Copied')
    } catch {
      setCopyStatus("Couldn't copy details.")
    }
  }

  return (
    <section
      role="alert"
      className={`border border-charcoal/20 bg-white p-4 text-sm text-charcoal ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 flex-1">{message}</p>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex min-h-11 shrink-0 items-center px-2 text-sm underline underline-offset-2"
          >
            Dismiss
          </button>
        )}
      </div>
      {details && (
        <details className="mt-3 border-t border-charcoal/10 pt-2">
          <summary className="min-h-11 cursor-pointer py-3 text-xs font-medium text-muted">
            Technical details
          </summary>
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
            <code className="break-all text-xs text-muted">{details}</code>
            <button
              type="button"
              onClick={copyDetails}
              className="min-h-11 shrink-0 border border-charcoal/20 px-3 text-xs font-medium"
            >
              Copy details
            </button>
            {copyStatus && <span role="status" className="text-xs text-muted">{copyStatus}</span>}
          </div>
        </details>
      )}
    </section>
  )
}

export default ErrorNotice
