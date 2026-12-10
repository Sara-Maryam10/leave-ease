import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Send } from 'lucide-react'
import {
  leaveService,
  type LeaveBalance,
  type LeaveType,
} from '../services/leaveService'

function getToday(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const leaveLabels: Record<LeaveType, string> = {
  CASUAL: 'Casual Leave',
  SICK: 'Sick Leave',
  EARNED: 'Earned Leave',
}

export default function ApplyLeavePage() {
  const navigate = useNavigate()

  const [leaveType, setLeaveType] = useState<LeaveType>('CASUAL')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reason, setReason] = useState('')
  const [balances, setBalances] = useState<LeaveBalance[]>([])
  const [loadingBalances, setLoadingBalances] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const loadBalances = async () => {
      try {
        const data = await leaveService.getMyBalances()
        setBalances(data)
      } catch {
        setError('Unable to load your leave balances.')
      } finally {
        setLoadingBalances(false)
      }
    }

    void loadBalances()
  }, [])

  const selectedBalance = balances.find(
    (balance) => balance.leaveType === leaveType
  )

  const requestedDays =
    startDate && endDate && endDate >= startDate
      ? Math.floor(
          (new Date(`${endDate}T00:00:00`).getTime() -
            new Date(`${startDate}T00:00:00`).getTime()) /
            86400000
        ) + 1
      : 0

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!startDate || !endDate || !reason.trim()) {
      setError('Please complete all required fields.')
      return
    }

    if (startDate < getToday()) {
      setError('Start date cannot be in the past.')
      return
    }

    if (endDate < startDate) {
      setError('End date cannot be before the start date.')
      return
    }

    if (selectedBalance && requestedDays > selectedBalance.remainingDays) {
      setError('Requested days exceed your available leave balance.')
      return
    }

    setSubmitting(true)

    try {
      await leaveService.applyLeave({
        leaveType,
        startDate,
        endDate,
        reason: reason.trim(),
      })

      setSuccess('Your leave application has been submitted successfully.')

      window.setTimeout(() => {
        navigate('/leave-history')
      }, 1000)
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ||
        'Unable to submit your leave application.'

      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div>
        <p className="text-sm font-medium text-green-800">
          Leave Management
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Apply for Leave
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Submit a new leave request for administrative approval.
        </p>
      </div>

      <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white p-3 text-green-800">
            <CalendarDays size={22} />
          </div>
          <div>
            <p className="text-sm font-semibold text-green-950">
              Available balance
            </p>
            <p className="text-xs text-green-800">
              {loadingBalances
                ? 'Loading balances...'
                : `${selectedBalance?.remainingDays ?? 0} days remaining for ${leaveLabels[leaveType]}`}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div>
          <label
            htmlFor="leaveType"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Leave category
          </label>

          <select
            id="leaveType"
            value={leaveType}
            onChange={(event) =>
              setLeaveType(event.target.value as LeaveType)
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
          >
            {Object.entries(leaveLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="startDate"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Start date
            </label>

            <input
              id="startDate"
              type="date"
              required
              min={getToday()}
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
            />
          </div>

          <div>
            <label
              htmlFor="endDate"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              End date
            </label>

            <input
              id="endDate"
              type="date"
              required
              min={startDate || getToday()}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
            />
          </div>
        </div>

        {requestedDays > 0 && (
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-600">
              Requested duration:{' '}
              <span className="font-bold text-slate-900">
                {requestedDays} {requestedDays === 1 ? 'day' : 'days'}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Includes both start and end dates. Weekends and holidays are
              currently counted.
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor="reason"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Reason for leave
          </label>

          <textarea
            id="reason"
            required
            maxLength={1000}
            rows={5}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Briefly explain the reason for your leave..."
            className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {reason.length}/1000 characters
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            {success}
          </div>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || loadingBalances}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit application'}
            {!submitting && <Send size={16} />}
          </button>
        </div>
      </form>
    </div>
  )
}
