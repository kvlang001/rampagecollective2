import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchProductWithVariantsBySlug, formatPrice } from '../lib/products'

function ProductDetailPage() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadProduct = async () => {
      setLoading(true)
      const nextProduct = await fetchProductWithVariantsBySlug(slug)

      if (isMounted) {
        setProduct(nextProduct)
        setSelectedImage(0)
        setLoading(false)
      }
    }

    loadProduct()

    return () => {
      isMounted = false
    }
  }, [slug])

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
        <div className="rounded-2xl border border-charcoal/15 bg-white p-10 text-center text-sm uppercase tracking-[0.28em] text-muted">
          Loading product…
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
  const variantGroups = product.variantGroups ?? { size: [], color: [] }

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-24">
      <div className="mb-8 text-[10px] font-medium uppercase tracking-[0.28em] text-muted">
        <Link to="/shop" className="hover:text-charcoal">Shop</Link>
        <span className="mx-3">/</span>
        <span>{product.category}</span>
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
              {product.category}
            </p>
            <h1 className="font-sans text-4xl font-bold text-charcoal md:text-5xl">{product.name}</h1>
          </div>

          <div className="text-2xl font-semibold text-charcoal">{formatPrice(product.basePrice)}</div>

          <div className="space-y-5 text-base text-muted">
            <p>{product.description || 'Premium essentials built for everyday motion.'}</p>
          </div>

          {variantGroups.size.length > 0 && (
            <div>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-muted">Size</p>
              <div className="flex flex-wrap gap-2">
                {variantGroups.size.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className="border border-charcoal/20 bg-white px-4 py-2 text-sm uppercase tracking-[0.12em] text-charcoal transition-colors hover:border-charcoal"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {variantGroups.color.length > 0 && (
            <div>
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-muted">Color</p>
              <div className="flex flex-wrap gap-2">
                {variantGroups.color.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className="border border-charcoal/20 bg-white px-4 py-2 text-sm uppercase tracking-[0.12em] text-charcoal transition-colors hover:border-charcoal"
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="inline-flex items-center justify-center bg-charcoal px-8 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-bone transition-colors hover:bg-[#1d1d1b]"
            >
              Add to bag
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
