import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdminErrors } from '../../components/admin/AdminErrorProvider'

function ThrowOnRender({ shouldThrow }) {
  if (shouldThrow) throw new Error('Intentional admin error-boundary test.')
  return null
}

function AdminErrorTestPage() {
  const { showError } = useAdminErrors()
  const [shouldThrow, setShouldThrow] = useState(false)

  return (
    <main className="min-h-screen bg-bone px-4 py-8 text-charcoal sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link to="/admin" className="inline-flex min-h-11 items-center underline underline-offset-2">
          Back to admin
        </Link>
        <h1 className="mt-5 text-3xl font-bold">Admin error checks</h1>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => showError(new TypeError('Failed to fetch'), 'Loading inventory')}
            className="min-h-11 border border-charcoal/20 bg-white px-4 text-left"
          >
            Network failure
          </button>
          <button
            type="button"
            onClick={() => showError({
              code: '23505',
              constraint: 'products_slug_key',
              message: 'duplicate key value violates unique constraint',
            }, 'Saving product')}
            className="min-h-11 border border-charcoal/20 bg-white px-4 text-left"
          >
            Duplicate slug
          </button>
          <button
            type="button"
            onClick={() => showError({
              code: '42501',
              message: 'new row violates row-level security policy',
            }, 'Saving product')}
            className="min-h-11 border border-charcoal/20 bg-white px-4 text-left"
          >
            Permission denied
          </button>
          <button
            type="button"
            onClick={() => showError({
              code: 'PGRST301',
              message: 'JWT expired',
            }, 'Loading inventory')}
            className="min-h-11 border border-charcoal/20 bg-white px-4 text-left"
          >
            Expired session
          </button>
          <button
            type="button"
            onClick={() => showError({
              code: 'PGRST116',
              message: 'The result contains 0 rows',
            }, 'Updating product')}
            className="min-h-11 border border-charcoal/20 bg-white px-4 text-left"
          >
            Missing item
          </button>
          <button
            type="button"
            onClick={() => setShouldThrow(true)}
            className="min-h-11 border border-charcoal/20 bg-white px-4 text-left"
          >
            Thrown render error
          </button>
        </div>
        <ThrowOnRender shouldThrow={shouldThrow} />
      </div>
    </main>
  )
}

export default AdminErrorTestPage
