export const generateSlug = (value) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .replace(/-{2,}/g, '-')

export const parseDollarsToCents = (value) => {
  const normalized = String(value ?? '').trim()
  if (!/^\d+(?:\.\d{0,2})?$/.test(normalized)) return null

  const amount = Number(normalized)
  if (!Number.isFinite(amount) || amount < 0 || amount > 100000) return null
  return Math.round(amount * 100)
}

export const parseTags = (value) => [...new Set(
  String(value ?? '')
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean),
)]

export const formatCentsForInput = (cents) =>
  cents == null ? '' : (Number(cents) / 100).toFixed(2)

export const createSkuSuggestion = (slug, size, color) =>
  [slug, size, color]
    .map((part) => generateSlug(String(part ?? '')))
    .filter(Boolean)
    .join('-')
    .toUpperCase()

export const getUniqueErrorMessage = (error, context = '') => {
  if (error?.code !== '23505') return null

  const constraintText = [
    error.constraint,
    error.message,
    error.details,
    error.hint,
    context,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (constraintText.includes('sku')) return 'That SKU is already taken.'
  if (constraintText.includes('category') && constraintText.includes('slug')) {
    return 'That category slug is already taken.'
  }
  if (constraintText.includes('slug')) return 'That product slug is already taken.'
  if (constraintText.includes('size') || constraintText.includes('color')) {
    return 'That size and color combination already exists.'
  }

  return 'A value that must be unique is already taken.'
}
