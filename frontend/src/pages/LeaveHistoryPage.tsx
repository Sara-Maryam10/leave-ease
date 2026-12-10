import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Clock, RefreshCw, XCircle } from 'lucide-react'
import {
  leaveService,
  type LeaveRequest,
  type LeaveStatus,
} from '../services/leaveService'

const leaveLabels: Record<string, string> = {
  CASUAL: 'Casual Leave',
  SICK: 'Sick Leave',
  EARNED: 'Earned Leave',
}

const statusStyles: Record<LeaveStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700',
  APPROVED: 'bg-emerald-50 text-emerald-700',
  REJECTED: 'bg-red-50 text-red-700',
  CANCELLED: 'bg-slate-100 text-slate-600',
}

export default function LeaveHistoryPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState<number | null>(null)

  const loadHistory = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await leaveService.getMyLeaveHistory()
      setRequests(data)
    } catch {
      setError('Unable to load leave history. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  const handleCancel = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this leave request?'
    )

    if (!confirmed) return

    setCancellingId(id)
    setError('')

    try {
      const updatedRequest = await leaveService.cancelLeave(id)

      setRequests((current) =>
        current.map((request) =>
          request.id === id ? updatedRequest : request
        )
      )
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ||
        'Unable to cancel this leave request.'

      setError(message)
    } finally {
      setCancellingId(null)
    }
  }

  const pendingCount = requests.filter(
    (request) => request.status === 'PENDING'
  ).length

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-green-800">
            Leave Management
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Leave History
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Track all your submitted leave applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadHistory()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total applications</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {requests.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Pending requests</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Approved requests</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {requests.filter((request) => request.status === 'APPROVED').length}
          </p>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="space-y-4">
        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <CalendarDays className="mx-auto mb-4 text-slate-300" size={38} />
            <h2 className="font-semibold text-slate-800">
              No leave applications found
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Your submitted applications will appear here.
            </p>
          </div>
        ) : (
          requests.map((request) => (
            <article
              key={request.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-bold text-slate-900">
                      {leaveLabels[request.leaveType]}
                    </h2>

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[request.status]}`}>
                      {request.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={16} />
                      {request.startDate} – {request.endDate}
                    </span>

                    <span className="inline-flex items-center gap-2">
                      <Clock size={16} />
                      {request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                </div>

                {request.status === 'PENDING' && (
                  <button
                    type="button"
                    onClick={() => void handleCancel(request.id)}
                    disabled={cancellingId === request.id}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle size={16} />
                    {cancellingId === request.id ? 'Cancelling...' : 'Cancel request'}
                  </button>
                )}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Reason
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {request.reason}
                </p>
              </div>

              {request.rejectionReason && (
                <div className="mt-4 rounded-xl bg-red-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
                    Rejection reason
                  </p>
                  <p className="mt-2 text-sm text-red-700">
                    {request.rejectionReason}
                  </p>
                </div>
              )}

              <p className="mt-4 text-xs text-slate-400">
                Submitted: {new Date(request.createdAt).toLocaleString()}
              </p>
            </article>
          ))
        )}
      </section>
    </div>
  )
}
