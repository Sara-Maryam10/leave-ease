import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  CalendarDays,
  UserCircle,
} from 'lucide-react'
import {
  adminService,
  type AdminEmployee,
} from '../services/adminService'

export default function AdminEmployeeDirectory() {
  const [employees, setEmployees] = useState<AdminEmployee[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadEmployees = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await adminService.getEmployees()
      setEmployees(data)
    } catch {
      setError('Unable to load employees. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadEmployees()
  }, [loadEmployees])

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return employees

    return employees.filter(
      (employee) =>
        employee.fullName.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query) ||
        String(employee.id).includes(query)
    )
  }, [employees, search])

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-green-700">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Employee Directory
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            View and search registered employee accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadEmployees()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-700">
            <Users size={22} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total employees</p>
            <p className="text-2xl font-bold text-slate-900">
              {employees.length}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label
          htmlFor="employee-search"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Search employees
        </label>
        <div className="relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="employee-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email or employee ID..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
          />
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-60 items-center justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <Users className="mx-auto mb-4 text-slate-300" size={40} />
          <h2 className="font-semibold text-slate-800">
            {search ? 'No matching employees' : 'No employees registered'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {search
              ? 'Try a different name, email or employee ID.'
              : 'Registered employees will appear here.'}
          </p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Registered Employees
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredEmployees.length} of {employees.length} employees
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredEmployees.map((employee) => (
              <article
                key={employee.id}
                className="flex flex-col gap-4 px-5 py-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
                    <UserCircle size={27} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {employee.fullName}
                    </h3>
                    <p className="mt-1 flex items-center gap-2 truncate text-sm text-slate-500">
                      <Mail size={14} className="shrink-0" />
                      {employee.email}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pl-14 sm:pl-0">
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                    {employee.role}
                  </span>

                  <span className="text-xs text-slate-400">
                    ID: {employee.id}
                  </span>

                  <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={14} />
                    {new Date(employee.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
