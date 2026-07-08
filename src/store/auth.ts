import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, TokenPair, Role } from '@/types'
import api from '@/lib/api'

interface AuthStore {
  user: User | null
  tokens: TokenPair | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  hasRole: (roles: Role[]) => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const res = await api.post('/auth/login', { email, password })
          // Backend: { success, message, data: { user: {...}, tokens: { access_token, refresh_token, expires_at } } }
          const { user, tokens } = res.data.data as { user: User; tokens: TokenPair }

          if (!['vendor', 'admin', 'super_admin'].includes(user.role)) {
            throw new Error('Access denied. This portal is for vendors and admins only.')
          }
          set({ user, tokens, isAuthenticated: true, isLoading: false })
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      logout: () => {
        api.post('/auth/logout').catch(() => {})
        set({ user: null, tokens: null, isAuthenticated: false })
      },

      hasRole: (roles) => {
        const { user } = get()
        return user ? roles.includes(user.role) : false
      },
    }),
    {
      name: 'mzansi_auth',
      partialize: (s) => ({
        user:            s.user,
        tokens:          s.tokens,
        isAuthenticated: s.isAuthenticated,
      }),
    }
  )
)
