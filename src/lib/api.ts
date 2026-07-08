import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Attach Bearer token from Zustand persisted store ────────────────────────
// Zustand `persist` with name:'mzansi_auth' stores:
// { state: { user, tokens: { access_token, refresh_token, expires_at }, isAuthenticated }, version: 0 }
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('mzansi_auth')
      if (raw) {
        const stored = JSON.parse(raw)
        const token = stored?.state?.tokens?.access_token
        if (token) config.headers.Authorization = `Bearer ${token}`
      }
    } catch { /* ignore */ }
  }
  return config
})

// ─── Auto-refresh on 401 ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const raw = localStorage.getItem('mzansi_auth')
        if (raw) {
          const stored = JSON.parse(raw)
          const refresh_token = stored?.state?.tokens?.refresh_token
          if (refresh_token) {
            const res = await axios.post(`${BASE_URL}/auth/refresh`, { refresh_token })
            // res.data = { success, message, data: { access_token, refresh_token, expires_at } }
            const newTokens = res.data.data
            const updated = {
              ...stored,
              state: { ...stored.state, tokens: newTokens },
            }
            localStorage.setItem('mzansi_auth', JSON.stringify(updated))
            original.headers.Authorization = `Bearer ${newTokens.access_token}`
            return api(original)
          }
        }
      } catch {
        localStorage.removeItem('mzansi_auth')
        window.location.href = '/auth/login'
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)

export default api
