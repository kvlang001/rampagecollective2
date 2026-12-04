import { describe, expect, it, vi } from 'vitest'

vi.mock('./supabase', () => ({ supabase: null }))

import { getProductImageStoragePath } from './adminProductImages'

describe('product image storage paths', () => {
  it('extracts image paths only from this product folder in the public bucket', () => {
    const url = 'https://project.supabase.co/storage/v1/object/public/product-images/products/product-1/photo.webp'

    expect(getProductImageStoragePath(url, 'product-1'))
      .toBe('products/product-1/photo.webp')
    expect(getProductImageStoragePath(url, 'product-2')).toBeNull()
    expect(getProductImageStoragePath('https://cdn.example.com/photo.webp', 'product-1')).toBeNull()
  })
})
