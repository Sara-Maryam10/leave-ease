import api from './api'

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  userId: number
  fullName: string
  email: string
  role: 'EMPLOYEE' | 'ADMIN'
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export const authService = {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data)
    return response.data
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', data)
    return response.data
  },

  saveSession(auth: AuthResponse): void {
    localStorage.setItem('leaveease_token', auth.accessToken)
    localStorage.setItem('leaveease_user', JSON.stringify({
      userId: auth.userId,
      fullName: auth.fullName,
      email: auth.email,
      role: auth.role,
    }))
  },

  logout(): void {
    localStorage.removeItem('leaveease_token')
    localStorage.removeItem('leaveease_user')
  },
}
