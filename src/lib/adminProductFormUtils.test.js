import { describe, expect, it } from 'vitest'
import {
  createSkuSuggestion,
  formatCentsForInput,
  generateSlug,
  getUniqueErrorMessage,
  parseDollarsToCents,
  parseTags,
} from './adminProductFormUtils'

describe('admin product form helpers', () => {
  it('generates lowercase slugs and uppercase SKU suggestions', () => {
    expect(generateSlug('  Café / Heavy Hoodie! ')).toBe('cafe-heavy-hoodie')
    expect(createSkuSuggestion('heavy-hoodie', 'XL', 'Bone')).toBe('HEAVY-HOODIE-XL-BONE')
  })

  it('converts valid dollar amounts to cents and formats cents for editing', () => {
    expect(parseDollarsToCents('19.95')).toBe(1995)
    expect(parseDollarsToCents('100000')).toBe(10000000)
    expect(parseDollarsToCents('19.999')).toBeNull()
    expect(parseDollarsToCents('100000.01')).toBeNull()
    expect(formatCentsForInput(1995)).toBe('19.95')
    expect(formatCentsForInput(null)).toBe('')
  })

  it('trims, lowercases, and de-duplicates tags', () => {
    expect(parseTags(' Streetwear, core, streetwear, , CORE ')).toEqual(['streetwear', 'core'])
  })

  it('translates duplicate slug and SKU database errors', () => {
    expect(getUniqueErrorMessage({
      code: '23505',
      message: 'duplicate key violates products_slug_key',
    })).toBe('That product slug is already taken.')

    expect(getUniqueErrorMessage({
      code: '23505',
      constraint: 'idx_product_variants_sku',
    })).toBe('That SKU is already taken.')
  })
})
