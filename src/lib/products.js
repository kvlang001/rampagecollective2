import { supabase } from './supabase'

export const formatPrice = (value) => {
  const amount = Number(value ?? 0)

  if (Number.isNaN(amount)) {
    return '$0.00'
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export const normalizeProductRecord = (product = {}) => {
  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : []
  const basePrice = Number(product.base_price ?? product.basePrice ?? 0)

  return {
    id: product.id ?? null,
    name: product.name ?? '',
    slug: product.slug ?? '',
    description: product.description ?? '',
    category: product.category ?? 'Uncategorized',
    basePrice,
    imageCount: images.length,
    images,
    isActive: Boolean(product.is_active ?? product.isActive ?? true),
    priceLabel: formatPrice(basePrice),
  }
}

export const normalizeVariantGroups = (variants = []) => {
  const uniqueValues = (key) => {
    const values = variants
      .map((variant) => variant?.attributes?.[key])
      .filter((value) => typeof value !== 'undefined' && value !== null && value !== '')

    return [...new Set(values)]
  }

  return {
    size: uniqueValues('size'),
    color: uniqueValues('color'),
  }
}

export const fetchActiveProducts = async () => {
  if (!supabase) {
    return []
  }

  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, description, category, base_price, images')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching products:', error)
    return []
  }

  return (data ?? []).map(normalizeProductRecord)
}

export const fetchProductBySlug = async (slug) => {
  if (!supabase || !slug) {
    return null
  }

  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, description, category, base_price, images')
    .eq('is_active', true)
    .eq('slug', slug)
    .maybeSingle()

  if (error) {
    console.error('Error fetching product by slug:', error)
    return null
  }

  return data ? normalizeProductRecord(data) : null
}

export const fetchProductVariants = async (productId) => {
  if (!supabase || !productId) {
    return []
  }

  const { data, error } = await supabase
    .from('product_variants')
    .select('attributes, sku, stock, price_override')
    .eq('product_id', productId)

  if (error) {
    console.error('Error fetching product variants:', error)
    return []
  }

  return (data ?? []).map((variant) => ({
    ...variant,
    attributes: variant.attributes ?? {},
  }))
}

export const fetchProductWithVariantsBySlug = async (slug) => {
  const product = await fetchProductBySlug(slug)

  if (!product) {
    return null
  }

  const variants = await fetchProductVariants(product.id)

  return {
    ...product,
    variants,
    variantGroups: normalizeVariantGroups(variants),
  }
}
