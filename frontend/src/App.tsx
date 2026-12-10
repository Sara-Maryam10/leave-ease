import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import EmployeeLayout from './layouts/EmployeeLayout'
import AdminLayout from './layouts/AdminLayout'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import EmployeeDashboard from './pages/EmployeeDashboard'
import ApplyLeavePage from './pages/ApplyLeavePage'
import LeaveHistoryPage from './pages/LeaveHistoryPage'

import AdminDashboard from './pages/AdminDashboard'
import AdminLeaveManagement from './pages/AdminLeaveManagement'
import AdminEmployeeDirectory from './pages/AdminEmployeeDirectory'

function HomeRedirect() {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  return (
    <Navigate
      to={user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'}
      replace
    />
  )
}

function UnauthorizedPage() {
  const { user } = useAuth()

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          Access denied
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          You don't have permission to access this workspace.
        </p>
        <button
          type="button"
          onClick={() => {
            window.location.href = user?.role === 'ADMIN'
              ? '/admin/dashboard'
              : '/dashboard'
          }}
          className="mt-6 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
        >
          Return to workspace
        </button>
      </div>
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        element={
          <ProtectedRoute allowedRoles={['EMPLOYEE']}>
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<EmployeeDashboard />} />
        <Route path="/apply-leave" element={<ApplyLeavePage />} />
        <Route path="/leave-history" element={<LeaveHistoryPage />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="leaves" element={<AdminLeaveManagement />} />
        <Route path="employees" element={<AdminEmployeeDirectory />} />
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
