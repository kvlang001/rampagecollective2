export const getErrorMessage = (err) => {
  if (typeof err === 'string') {
    return err.trim() || 'An unexpected error occurred.'
  }

  if (!err || typeof err !== 'object') {
    return 'An unexpected error occurred.'
  }

  const message = typeof err.message === 'string' ? err.message.trim() : ''
  const metadata = [
    ['code', err.code],
    ['details', err.details],
    ['hint', err.hint],
  ]
    .filter(([, value]) => typeof value === 'string' && value.trim() !== '')
    .map(([label, value]) => `${label}: ${value.trim()}`)

  if (!message && metadata.length === 0) {
    return 'An unexpected error occurred.'
  }

  return [message || 'Database request failed.', ...metadata].join(' — ')
}
