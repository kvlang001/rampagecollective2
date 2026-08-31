import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchActiveProducts, formatPrice } from '../lib/products'

function ShopPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadProducts = async () => {
      setLoading(true)
      const activeProducts = await fetchActiveProducts()

      if (isMounted) {
        setProducts(activeProducts)
        setLoading(false)
      }
    }

    loadProducts()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <main className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-24">
      <div className="mb-10">
        <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-muted">
          Shop all
        </p>
        <h1 className="font-sans text-4xl font-bold text-charcoal md:text-6xl">
          The Collection
        </h1>
      </div>

      <div className="mb-10 flex flex-wrap gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-muted">
        {['All', 'New Arrivals', 'Essentials', 'Outerwear', 'Accessories', 'Sale'].map((filter) => (
          <button
            key={filter}
            type="button"
            className="border border-charcoal/15 bg-white px-4 py-3 transition-colors hover:border-charcoal hover:text-charcoal"
          >
            {filter}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-charcoal/15 bg-white p-8 text-center text-sm uppercase tracking-[0.28em] text-muted">
          Loading products…
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-charcoal/25 bg-white p-12 text-center">
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-muted">
            Catalog update
          </p>
          <h2 className="font-sans text-2xl font-semibold text-charcoal">No active products are available yet.</h2>
          <p className="mt-3 text-muted">New drops will appear here once they are published in Supabase.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const primaryImage = product.images?.[0] ?? ''

            return (
              <Link
                key={product.id ?? product.slug}
                to={`/products/${product.slug}`}
                className="group block overflow-hidden border border-charcoal/20 bg-white transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative h-72 overflow-hidden bg-[#e8e4df]">
                  {primaryImage ? (
                    <img
                      src={primaryImage}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.04),transparent_65%)]" />
                  )}
                  {!primaryImage && (
                    <div className="absolute inset-0 flex items-center justify-center px-3 text-center">
                      <span className="font-gothic text-[clamp(2.6rem,4.5vw,4.4rem)] leading-[0.8] tracking-[0.08em] text-charcoal/80 drop-shadow-[0_1px_0_rgba(255,255,255,0.3)]">
                        COMING<br />SOON
                      </span>
                    </div>
                  )}
                </div>
                <div className="space-y-4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-muted">
                      {product.category}
                    </p>
                    <span className="font-sans text-lg font-semibold text-charcoal">
                      {formatPrice(product.basePrice)}
                    </span>
                  </div>
                  <h2 className="font-sans text-xl font-semibold text-charcoal">{product.name}</h2>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <div className="mt-16 rounded-[2rem] bg-charcoal px-8 py-12 text-bone md:px-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.32em] text-[#a8a6a0]">
              Built for motion
            </p>
            <h2 className="font-sans text-3xl font-bold">Need a capsule edit?</h2>
          </div>
          <Link to="/drops" className="inline-flex items-center justify-center border border-bone/30 px-6 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-bone transition-colors hover:bg-bone hover:text-charcoal">
            Explore drops
          </Link>
        </div>
      </div>
    </main>
  )
}

export default ShopPage
