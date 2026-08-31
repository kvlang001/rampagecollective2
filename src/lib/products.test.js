import { describe, expect, it } from 'vitest'
import { formatPrice, normalizeProductRecord, normalizeVariantGroups } from './products'

describe('product data helpers', () => {
  it('formats the base price as USD currency', () => {
    expect(formatPrice(65)).toBe('$65.00')
    expect(formatPrice('65.00')).toBe('$65.00')
  })

  it('normalizes the RAMPAGE HOODIE product shape from Supabase', () => {
    const product = {
      id: 'abc-123',
      name: 'RAMPAGE HOODIE',
      slug: 'rampage-hoodie',
      description: 'Heavyweight fleece hoodie.',
      category: 'Outerwear',
      base_price: 65,
      images: [
        'https://cdn.example.com/rampage-hoodie-1.jpg',
        'https://cdn.example.com/rampage-hoodie-2.jpg',
        'https://cdn.example.com/rampage-hoodie-3.jpg',
        'https://cdn.example.com/rampage-hoodie-4.jpg',
      ],
      is_active: true,
    }

    expect(normalizeProductRecord(product)).toMatchObject({
      id: 'abc-123',
      name: 'RAMPAGE HOODIE',
      slug: 'rampage-hoodie',
      category: 'Outerwear',
      basePrice: 65,
      images: [
        'https://cdn.example.com/rampage-hoodie-1.jpg',
        'https://cdn.example.com/rampage-hoodie-2.jpg',
        'https://cdn.example.com/rampage-hoodie-3.jpg',
        'https://cdn.example.com/rampage-hoodie-4.jpg',
      ],
      imageCount: 4,
      priceLabel: '$65.00',
    })
  })

  it('groups product variant attributes into size and color options', () => {
    const variants = [
      { attributes: { size: 'S', color: 'Black' }, sku: 'RH-S-BLK' },
      { attributes: { size: 'M', color: 'Black' }, sku: 'RH-M-BLK' },
      { attributes: { size: 'L', color: 'Black' }, sku: 'RH-L-BLK' },
      { attributes: { size: 'M', color: 'Bone' }, sku: 'RH-M-BNE' },
    ]

    expect(normalizeVariantGroups(variants)).toEqual({
      size: ['S', 'M', 'L'],
      color: ['Black', 'Bone'],
    })
  })
})
