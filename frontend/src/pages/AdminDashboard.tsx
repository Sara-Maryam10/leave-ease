import { useEffect, useState } from 'react'
import {
  Users,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  adminService,
  type AdminDashboardStats,
} from '../services/adminService'

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await adminService.getDashboard()
      setStats(data)
    } catch {
      setError('Unable to load dashboard statistics. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDashboard()
  }, [])

  const cards = stats
    ? [
        {
          label: 'Total Employees',
          value: stats.totalEmployees,
          icon: Users,
          style: 'bg-green-50 text-green-700',
          description: 'Registered employees',
        },
        {
          label: 'Total Leave Requests',
          value: stats.totalLeaveRequests,
          icon: ClipboardList,
          style: 'bg-blue-50 text-blue-700',
          description: 'All submitted requests',
        },
        {
          label: 'Pending Requests',
          value: stats.pendingRequests,
          icon: Clock,
          style: 'bg-amber-50 text-amber-700',
          description: 'Awaiting your review',
        },
        {
          label: 'Approved Requests',
          value: stats.approvedRequests,
          icon: CheckCircle2,
          style: 'bg-emerald-50 text-emerald-700',
          description: 'Successfully approved',
        },
        {
          label: 'Rejected Requests',
          value: stats.rejectedRequests,
          icon: XCircle,
          style: 'bg-red-50 text-red-700',
          description: 'Requests declined',
        },
      ]
    : []

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-green-700">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor employee leave activity and manage requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-60 items-center justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
        </div>
      ) : stats ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map(({ label, value, icon: Icon, style, description }) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {label}
                    </p>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                      {value}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${style}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-green-100 bg-green-900 p-6 text-white sm:p-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-green-200">
                  Action required
                </p>
                <h2 className="mt-2 text-2xl font-bold">
                  {stats.pendingRequests} leave requests awaiting review
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-green-100">
                  Review employee applications and approve or reject requests
                  with the appropriate decision.
                </p>
              </div>

              <Link
                to="/admin/leaves"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
              >
                Review requests
                <ArrowRight size={17} />
              </Link>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <Link
              to="/admin/leaves"
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-green-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-green-50 p-3 text-green-700">
                  <ClipboardList size={23} />
                </div>
                <ArrowRight
                  size={19}
                  className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-green-700"
                />
              </div>
              <h3 className="mt-5 font-semibold text-slate-900">
                Manage Leave Requests
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Review employee applications and manage approval decisions.
              </p>
            </Link>

            <Link
              to="/admin/employees"
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-green-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-green-50 p-3 text-green-700">
                  <Users size={23} />
                </div>
                <ArrowRight
                  size={19}
                  className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-green-700"
                />
              </div>
              <h3 className="mt-5 font-semibold text-slate-900">
                Employee Directory
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                View registered employees and their account information.
              </p>
            </Link>
          </section>
        </>
      ) : null}
    </div>
  )
}
