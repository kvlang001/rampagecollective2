import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  fetchProductWithVariantsBySlug,
  formatPrice,
  getEffectivePriceCents,
  isSupabaseConfigured,
  normalizeVariantGroups,
  SUPABASE_NOT_CONFIGURED_MESSAGE,
} from '../lib/products'
import { getErrorMessage } from '../lib/getErrorMessage'

const isOutOfStock = (variant) => !(Number(variant?.stock_quantity ?? 0) > 0)

function ProductDetailPage() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isMounted = true

    const loadProduct = async () => {
      setLoading(true)
      setError('')
      setProduct(null)

      if (!isSupabaseConfigured()) {
        setError(SUPABASE_NOT_CONFIGURED_MESSAGE)
        setLoading(false)
        return
      }

      try {
        const nextProduct = await fetchProductWithVariantsBySlug(slug)

        if (isMounted) {
          setProduct(nextProduct)
          setSelectedImage(0)
          const variants = nextProduct?.product_variants ?? []
          const defaultVariant = variants.find((variant) => !isOutOfStock(variant)) ?? variants[0]
          setSelectedSize(defaultVariant?.size ?? '')
          setSelectedColor(defaultVariant?.color ?? '')
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err))
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadProduct()

    return () => {
      isMounted = false
    }
  }, [slug, reloadKey])

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
        <div className="rounded-2xl border border-charcoal/15 bg-white p-10 text-center text-sm uppercase tracking-[0.28em] text-muted">
          Loading product…
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
        <div className="rounded-2xl border border-dashed border-charcoal/25 bg-white p-12 text-center">
          <p className="text-muted">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-6 inline-flex items-center justify-center border border-charcoal/20 px-6 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-charcoal transition-colors hover:bg-charcoal hover:text-bone"
          >
            Try again
          </button>
        </div>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
        <div className="rounded-2xl border border-dashed border-charcoal/25 bg-white p-12 text-center">
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-muted">
            Product not found
          </p>
          <h1 className="font-sans text-3xl font-bold text-charcoal">This item is not available right now.</h1>
          <Link to="/shop" className="mt-6 inline-flex items-center justify-center border border-charcoal/20 px-6 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-charcoal transition-colors hover:bg-charcoal hover:text-bone">
            Back to shop
          </Link>
        </div>
      </main>
    )
  }

  const gallery = product.images?.length ? product.images : []
  const primaryImage = gallery[selectedImage] ?? gallery[0]
  const variants = product.product_variants ?? []
  const variantGroups = normalizeVariantGroups(variants)
  const selectedVariant = variants.find((variant) =>
    (!selectedSize || variant.size === selectedSize) &&
    (!selectedColor || variant.color === selectedColor),
  )
  const selectedPrice = selectedVariant
    ? getEffectivePriceCents(product, selectedVariant)
    : Number(product.base_price_cents ?? 0)
  const compareAtPrice = product.compare_at_price_cents
  const stockQuantity = Number(selectedVariant?.stock_quantity ?? 0)
  const lowStockThreshold = Number(selectedVariant?.low_stock_threshold ?? 0)
  const stockMessage = !selectedVariant || stockQuantity <= 0
    ? 'Sold out'
    : stockQuantity <= lowStockThreshold
      ? `Only ${stockQuantity} left`
      : 'In stock'

  const availableVariantsForOption = (key, value) =>
    variants.filter((variant) => variant[key] === value && !isOutOfStock(variant))

  const optionIsUnavailable = (key, value) => availableVariantsForOption(key, value).length === 0

  const selectSize = (size) => {
    const availableVariants = availableVariantsForOption('size', size)
    const matchingVariant = availableVariants.find((variant) => variant.color === selectedColor) ?? availableVariants[0]
    setSelectedSize(size)
    setSelectedColor(matchingVariant?.color ?? '')
  }

  const selectColor = (color) => {
    const availableVariants = availableVariantsForOption('color', color)
    const matchingVariant = availableVariants.find((variant) => variant.size === selectedSize) ?? availableVariants[0]
    setSelectedColor(color)
    setSelectedSize(matchingVariant?.size ?? '')
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
      <div className="mb-8 text-[10px] font-medium uppercase tracking-[0.28em] text-muted">
        <Link to="/shop" className="hover:text-charcoal">Shop</Link>
        <span className="mx-3">/</span>
        <span>{product.categories?.name ?? ''}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="overflow-hidden border border-charcoal/15 bg-white">
            {primaryImage ? (
              <img src={primaryImage} alt={product.name} className="h-[520px] w-full object-cover" />
            ) : (
              <div className="flex h-[520px] items-center justify-center bg-[#e8e4df] text-center font-gothic text-[clamp(2.6rem,4.5vw,4rem)] tracking-[0.08em] text-charcoal/80">
                COMING<br />SOON
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {gallery.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  className={`overflow-hidden border ${selectedImage === index ? 'border-charcoal' : 'border-charcoal/15'} bg-white`}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img src={image} alt={`${product.name} view ${index + 1}`} className="h-24 w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div>
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-muted">
              {product.categories?.name ?? ''}
            </p>
            <h1 className="font-sans text-4xl font-bold text-charcoal md:text-5xl">{product.name}</h1>
          </div>

          <div>
            <span className="text-2xl font-semibold text-charcoal">{formatPrice(selectedPrice)}</span>
            {compareAtPrice != null && (
              <span className="ml-3 text-lg text-muted line-through">{formatPrice(compareAtPrice)}</span>
            )}
          </div>

          <div className="space-y-5 text-base text-muted">
            <p>{product.short_description || product.description || 'Premium essentials built for everyday motion.'}</p>
          </div>

          {variantGroups.size.length > 1 && (
            <div>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-muted">Size</p>
              <div className="flex flex-wrap gap-2">
                {variantGroups.size.map((size) => {
                  const unavailable = optionIsUnavailable('size', size)
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={unavailable}
                      onClick={() => selectSize(size)}
                      className={`border border-charcoal/20 bg-white px-4 py-2 text-sm uppercase tracking-[0.12em] text-charcoal transition-colors hover:border-charcoal disabled:cursor-not-allowed disabled:opacity-50 ${selectedSize === size ? 'border-charcoal' : ''}`}
                    >
                      {size}{unavailable ? ' — Sold out' : ''}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {variantGroups.color.length > 1 && (
            <div>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-muted">Color</p>
              <div className="flex flex-wrap gap-2">
                {variantGroups.color.map((color) => {
                  const unavailable = optionIsUnavailable('color', color)
                  return (
                    <button
                      key={color}
                      type="button"
                      disabled={unavailable}
                      onClick={() => selectColor(color)}
                      className={`border border-charcoal/20 bg-white px-4 py-2 text-sm uppercase tracking-[0.12em] text-charcoal transition-colors hover:border-charcoal disabled:cursor-not-allowed disabled:opacity-50 ${selectedColor === color ? 'border-charcoal' : ''}`}
                    >
                      {color}{unavailable ? ' — Sold out' : ''}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <p className="text-sm text-muted">{stockMessage}</p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center justify-center bg-charcoal px-8 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-bone opacity-60"
            >
              Coming soon
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center border border-charcoal/20 px-8 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-charcoal transition-colors hover:border-charcoal"
            >
              Save for later
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default ProductDetailPage
