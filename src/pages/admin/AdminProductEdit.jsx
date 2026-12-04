import { Link } from 'react-router-dom'

function AdminProductEditPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bone px-4 py-10 text-charcoal">
      <section className="w-full max-w-xl border border-charcoal/15 bg-white p-6 sm:p-10">
        <h1 className="text-3xl font-bold">Coming next</h1>
        <Link
          to="/admin"
          className="mt-6 inline-flex min-h-11 items-center border border-charcoal/20 px-5 text-sm font-medium text-charcoal"
        >
          Back to admin
        </Link>
      </section>
    </main>
  )
}

export default AdminProductEditPage
