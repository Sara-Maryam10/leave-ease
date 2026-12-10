import { useCallback, useEffect, useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  Clock,
  CalendarDays,
  RefreshCw,
  ClipboardList,
  UserCircle,
} from 'lucide-react'
import {
  adminService,
} from '../services/adminService'
import type { LeaveRequest } from '../services/leaveService'

const leaveLabels: Record<string, string> = {
  CASUAL: 'Casual Leave',
  SICK: 'Sick Leave',
  EARNED: 'Earned Leave',
}

export default function AdminLeaveManagement() {
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [processingId, setProcessingId] = useState<number | null>(null)
  const [rejectingId, setRejectingId] = useState<number | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await adminService.getPendingLeaves()
      setRequests(data)
    } catch {
      setError('Unable to load pending requests. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadRequests()
  }, [loadRequests])

  const handleApprove = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to approve this leave request?'
    )

    if (!confirmed) return

    setProcessingId(id)
    setError('')
    setSuccess('')

    try {
      await adminService.approveLeave(id)
      setRequests((current) => current.filter((request) => request.id !== id))
      setSuccess('Leave request approved successfully.')
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ||
        'Unable to approve this request.'

      setError(message)
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async () => {
    if (rejectingId === null) return

    const reason = rejectionReason.trim()

    if (!reason) {
      setError('Please provide a rejection reason.')
      return
    }

    setProcessingId(rejectingId)
    setError('')
    setSuccess('')

    try {
      await adminService.rejectLeave(rejectingId, reason)
      setRequests((current) =>
        current.filter((request) => request.id !== rejectingId)
      )
      setSuccess('Leave request rejected successfully.')
      setRejectingId(null)
      setRejectionReason('')
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ||
        'Unable to reject this request.'

      setError(message)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-green-700">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Leave Requests
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review and manage employee leave applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadRequests()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
            <Clock size={22} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Awaiting review</p>
            <p className="text-2xl font-bold text-slate-900">
              {requests.length}
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-60 items-center justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <ClipboardList className="mx-auto mb-4 text-slate-300" size={40} />
          <h2 className="font-semibold text-slate-800">
            No pending leave requests
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            New employee applications will appear here.
          </p>
        </div>
      ) : (
        <section className="space-y-5">
          {requests.map((request) => (
            <article
              key={request.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-green-50 p-3 text-green-700">
                      <UserCircle size={25} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900">
                        {request.employeeName}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {request.employeeEmail}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                      {leaveLabels[request.leaveType]}
                    </span>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                      PENDING
                    </span>
                  </div>
                </div>

                <span className="text-xs text-slate-400">
                  Request #{request.id}
                </span>
              </div>

              <div className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Leave period
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <CalendarDays size={16} className="text-green-700" />
                    {request.startDate} – {request.endDate}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Duration
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {request.totalDays} {request.totalDays === 1 ? 'day' : 'days'}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Employee's reason
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {request.reason}
                </p>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Submitted: {new Date(request.createdAt).toLocaleString()}
              </p>

              {rejectingId === request.id ? (
                <div className="mt-5 space-y-3 rounded-xl border border-red-100 bg-red-50/50 p-4">
                  <label
                    htmlFor={`rejection-reason-${request.id}`}
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Reason for rejection
                  </label>
                  <textarea
                    id={`rejection-reason-${request.id}`}
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    maxLength={1000}
                    rows={3}
                    placeholder="Explain why this leave request is being rejected..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                  />
                  <div className="flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setRejectingId(null)
                        setRejectionReason('')
                        setError('')
                      }}
                      disabled={processingId !== null}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReject()}
                      disabled={processingId !== null || !rejectionReason.trim()}
                      className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {processingId === request.id ? 'Rejecting...' : 'Confirm rejection'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setRejectingId(request.id)
                      setRejectionReason('')
                      setError('')
                    }}
                    disabled={processingId !== null}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleApprove(request.id)}
                    disabled={processingId !== null}
                    className="inline-flex items-center gap-2 rounded-xl bg-green-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-900 disabled:opacity-50"
                  >
                    <CheckCircle2 size={17} />
                    {processingId === request.id ? 'Processing...' : 'Approve'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
