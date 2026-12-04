import { Component } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { describeError } from '../../lib/getErrorMessage'

class AdminBoundaryContent extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      const description = describeError(this.state.error, 'Admin page')
      return (
        <main className="flex min-h-screen items-center justify-center bg-bone px-4 py-8 text-charcoal">
          <section className="w-full max-w-xl border border-charcoal/15 bg-white p-6 sm:p-8">
            <h1 className="text-2xl font-bold">Something went wrong on this page.</h1>
            <details className="mt-4 border-t border-charcoal/10 pt-2">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">Technical details</summary>
              <code className="block break-all pb-3 text-xs text-muted">{description.details}</code>
            </details>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-11 bg-charcoal px-5 text-sm font-medium text-bone"
              >
                Reload page
              </button>
              <Link
                to="/admin"
                className="inline-flex min-h-11 items-center justify-center border border-charcoal/20 px-5 text-sm font-medium"
              >
                Back to admin
              </Link>
            </div>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}

function AdminRouteBoundary({ children }) {
  const location = useLocation()
  return <AdminBoundaryContent key={location.pathname}>{children}</AdminBoundaryContent>
}

export default AdminRouteBoundary
