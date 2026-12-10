import api from './api'

export type LeaveType = 'CASUAL' | 'SICK' | 'EARNED'

export type LeaveStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'

export interface LeaveBalance {
  leaveType: LeaveType
  allocatedDays: number
  usedDays: number
  remainingDays: number
}

export interface LeaveRequest {
  id: number
  employeeId: number
  employeeName: string
  employeeEmail: string
  leaveType: LeaveType
  startDate: string
  endDate: string
  totalDays: number
  reason: string
  status: LeaveStatus
  rejectionReason: string | null
  createdAt: string
}

export interface ApplyLeaveRequest {
  leaveType: LeaveType
  startDate: string
  endDate: string
  reason: string
}

export const leaveService = {
  async getMyBalances(): Promise<LeaveBalance[]> {
    const response = await api.get<LeaveBalance[]>('/balances/me')
    return response.data
  },

  async getMyLeaveHistory(): Promise<LeaveRequest[]> {
    const response = await api.get<LeaveRequest[]>('/leaves/me')
    return response.data
  },

  async applyLeave(data: ApplyLeaveRequest): Promise<LeaveRequest> {
    const response = await api.post<LeaveRequest>('/leaves', data)
    return response.data
  },

  async cancelLeave(id: number): Promise<LeaveRequest> {
    const response = await api.delete<LeaveRequest>(`/leaves/${id}`)
    return response.data
  },
}
