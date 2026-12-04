import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

function AdminDashboardPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  return (
    <main className="min-h-screen bg-bone px-4 py-10 text-charcoal sm:px-8">
      <section className="mx-auto w-full max-w-4xl border border-charcoal/15 bg-white p-6 sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Admin</h1>
            <p className="mt-3 text-muted">Welcome to the admin dashboard</p>
            <p className="mt-2 break-all text-sm text-muted">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-11 w-full bg-charcoal px-5 text-sm font-medium uppercase tracking-[0.18em] text-bone sm:w-auto"
          >
            Sign out
          </button>
        </div>
      </section>
    </main>
  )
}

export default AdminDashboardPage
