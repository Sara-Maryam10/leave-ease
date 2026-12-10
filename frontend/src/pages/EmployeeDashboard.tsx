import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  CheckCircle2,
  ArrowRight,
  BriefcaseBusiness,
  TrendingUp,
} from 'lucide-react'
import {
  leaveService,
  type LeaveBalance,
  type LeaveRequest,
} from '../services/leaveService'

const statusStyles: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700',
  APPROVED: 'bg-emerald-50 text-emerald-700',
  REJECTED: 'bg-red-50 text-red-700',
  CANCELLED: 'bg-slate-100 text-slate-600',
}

const leaveLabels: Record<string, string> = {
  CASUAL: 'Casual Leave',
  SICK: 'Sick Leave',
  EARNED: 'Earned Leave',
}

export default function EmployeeDashboard() {
  const [balances, setBalances] = useState<LeaveBalance[]>([])
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [balanceData, requestData] = await Promise.all([
          leaveService.getMyBalances(),
          leaveService.getMyLeaveHistory(),
        ])

        setBalances(balanceData)
        setRequests(requestData)
      } catch {
        setError('Unable to load dashboard data. Please refresh the page.')
      } finally {
        setLoading(false)
      }
    }

    void loadDashboard()
  }, [])

  const totalAllocated = balances.reduce(
    (total, item) => total + item.allocatedDays, 0
  )

  const totalUsed = balances.reduce(
    (total, item) => total + item.usedDays, 0
  )

  const totalRemaining = balances.reduce(
    (total, item) => total + item.remainingDays, 0
  )

  const pendingCount = requests.filter(
    (request) => request.status === 'PENDING'
  ).length

  const statistics = [
    {
      label: 'Total Allocated',
      value: totalAllocated,
      description: 'Days per year',
      icon: CalendarDays,
      color: 'bg-green-50 text-green-800',
    },
    {
      label: 'Available Balance',
      value: totalRemaining,
      description: 'Days remaining',
      icon: TrendingUp,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Leave Used',
      value: totalUsed,
      description: 'Days utilized',
      icon: BriefcaseBusiness,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Pending Requests',
      value: pendingCount,
      description: 'Awaiting review',
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
  ]

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-green-800">
            Employee Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Your Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Here's an overview of your leave activity.
          </p>
        </div>

        <Link
          to="/apply-leave"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-900"
        >
          <CalendarPlus size={18} />
          Apply for Leave
        </Link>
      </section>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>
                <div className={`rounded-xl p-2.5 ${item.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {item.description}
              </p>
            </div>
          )
        })}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Leave Balance
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your available leave allocation
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {balances.map((balance) => {
            const percentage = balance.allocatedDays > 0
              ? Math.min(
                  100,
                  (balance.usedDays / balance.allocatedDays) * 100
                )
              : 0

            return (
              <div
                key={balance.leaveType}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-sm font-semibold text-slate-700">
                  {leaveLabels[balance.leaveType]}
                </p>

                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-bold text-slate-900">
                      {balance.remainingDays}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Days available
                    </p>
                  </div>

                  <p className="text-sm text-slate-500">
                    {balance.usedDays}/{balance.allocatedDays} used
                  </p>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        {balances.length === 0 && (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            No leave balances are available.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
          <div>
            <h2 className="font-bold text-slate-900">
              Recent Leave Applications
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your latest leave requests
            </p>
          </div>

          <Link
            to="/leave-history"
            className="flex items-center gap-1 text-sm font-semibold text-green-800 hover:text-green-800"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {requests.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <CheckCircle2 className="mx-auto mb-3 text-slate-300" size={32} />
            <p className="font-medium text-slate-700">
              No leave applications yet
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Your leave requests will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Leave Type</th>
                  <th className="px-5 py-4 font-semibold">Dates</th>
                  <th className="px-5 py-4 font-semibold">Days</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {requests.slice(0, 5).map((request) => (
                  <tr key={request.id}>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {leaveLabels[request.leaveType]}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {request.startDate} – {request.endDate}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {request.totalDays}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[request.status]}`}>
                        {request.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
