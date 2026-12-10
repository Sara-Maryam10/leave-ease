import api from './api'
import type { LeaveRequest } from './leaveService'

export interface AdminDashboardStats {
  totalEmployees: number
  totalLeaveRequests: number
  pendingRequests: number
  approvedRequests: number
  rejectedRequests: number
}

export interface AdminEmployee {
  id: number
  fullName: string
  email: string
  role: string
  createdAt: string
}

export const adminService = {
  async getDashboard(): Promise<AdminDashboardStats> {
    const response = await api.get<AdminDashboardStats>('/admin/dashboard')
    return response.data
  },

  async getPendingLeaves(): Promise<LeaveRequest[]> {
    const response = await api.get<LeaveRequest[]>('/admin/leaves/pending')
    return response.data
  },

  async approveLeave(id: number): Promise<LeaveRequest> {
    const response = await api.put<LeaveRequest>(`/admin/leaves/${id}/approve`)
    return response.data
  },

  async rejectLeave(id: number, reason: string): Promise<LeaveRequest> {
    const response = await api.put<LeaveRequest>(
      `/admin/leaves/${id}/reject`,
      { reason }
    )
    return response.data
  },

  async getEmployees(): Promise<AdminEmployee[]> {
    const response = await api.get<AdminEmployee[]>('/admin/employees')
    return response.data
  },
}
