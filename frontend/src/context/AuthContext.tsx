import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'

import {
  authService,
  type AuthResponse,
  type LoginRequest,
  type RegisterRequest,
} from '../services/authService'

export interface AuthUser {
  userId: number
  fullName: string
  email: string
  role: 'EMPLOYEE' | 'ADMIN'
}

interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (data: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function getStoredUser(): AuthUser | null {
  try {
    const token = localStorage.getItem('leaveease_token')
    const storedUser = localStorage.getItem('leaveease_user')

    if (!token || !storedUser) return null

    return JSON.parse(storedUser) as AuthUser
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser)

  const updateSession = (auth: AuthResponse) => {
    authService.saveSession(auth)

    setUser({
      userId: auth.userId,
      fullName: auth.fullName,
      email: auth.email,
      role: auth.role,
    })
  }

  const login = async (data: LoginRequest) => {
    const auth = await authService.login(data)
    updateSession(auth)
  }

  const register = async (data: RegisterRequest) => {
    const auth = await authService.register(data)
    updateSession(auth)
  }

  const logout = () => {
    authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
