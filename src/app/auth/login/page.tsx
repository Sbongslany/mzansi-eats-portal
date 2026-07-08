'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ChefHat, Eye, EyeOff, ArrowRight, ShieldCheck, Store } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import toast from 'react-hot-toast'
import { AxiosError } from 'axios'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'

export default function LoginPage() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const { login, isLoading, isAuthenticated, user } = useAuthStore()
  const router = useRouter()

  // Already authenticated → redirect to correct portal
  useEffect(() => {
    if (!isAuthenticated || !user) return
    redirectUser(user.role)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user])

  function redirectUser(role: string) {
    if (['admin', 'super_admin'].includes(role)) {
      router.replace('/admin/dashboard')
    } else if (role === 'vendor') {
      // Check if restaurant exists before going to dashboard
      checkVendorRestaurant()
    }
  }

  async function checkVendorRestaurant() {
    try {
      await api.get('/vendor/restaurant')
      router.replace('/vendor/dashboard')
    } catch {
      // 404 = no restaurant yet → onboarding
      router.replace('/vendor/onboarding')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await login(email, password)
      const { user: u } = useAuthStore.getState()
      if (!u) return
      toast.success(`Welcome back, ${u.first_name}!`)
      redirectUser(u.role)
    } catch (err) {
      const axiosErr = err as AxiosError<{ error: string }>
      toast.error(axiosErr.response?.data?.error ?? (err as Error).message ?? 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex noise" style={{ background: 'var(--surface-0)' }}>

      {/* ── Left decorative panel ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 p-12 relative overflow-hidden"
        style={{ background: 'var(--surface-1)', borderRight: '1px solid var(--border)' }}>

        <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: 'var(--brand)' }} />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ background: 'var(--brand-light)' }} />

        <div className="relative">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center glow-brand">
              <ChefHat size={20} color="white" />
            </div>
            <div>
              <p className="font-display font-800 text-base">Mzansi Eats</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Partner Portal</p>
            </div>
          </div>

          <h2 className="font-display text-4xl font-800 leading-tight mb-4">
            Supporting Local<br />
            <span className="text-gradient">Flavour</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Manage your restaurant, track orders, and grow your business on
            South Africa&apos;s premier food delivery platform.
          </p>
        </div>

        <div className="relative space-y-3">
          {[
            { icon: Store,       label: 'Vendor Portal',   desc: 'Manage restaurant & menu' },
            { icon: ShieldCheck, label: 'Admin Dashboard', desc: 'Platform management & analytics' },
          ].map(({ icon: Icon, label, desc }) => (
            <motion.div key={label}
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-3 p-4 rounded-xl"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: 'var(--brand-glow)', border: '1px solid rgba(230,57,70,0.2)' }}>
                <Icon size={16} style={{ color: 'var(--brand-light)' }} />
              </div>
              <div>
                <p className="text-sm font-600">{label}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Right – login form ────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl brand-gradient flex items-center justify-center">
              <ChefHat size={18} color="white" />
            </div>
            <p className="font-display font-800">Mzansi Eats</p>
          </div>

          <h1 className="font-display text-3xl font-800 mb-1">Sign in</h1>
          <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
            Vendor &amp; Admin access only
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                style={{ color: 'var(--text-muted)' }}>Email</label>
              <input type="email" value={email} required
                onChange={e => setEmail(e.target.value)}
                className="input" placeholder="you@restaurant.co.za" />
            </div>

            <div>
              <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                style={{ color: 'var(--text-muted)' }}>Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={password} required
                  onChange={e => setPassword(e.target.value)}
                  className="input pr-10" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link href="/auth/forgot-password"
                className="text-xs" style={{ color: 'var(--brand-light)' }}>
                Forgot password?
              </Link>
            </div>

            <motion.button type="submit"
              className="btn-primary w-full justify-center"
              whileTap={{ scale: 0.98 }} disabled={isLoading}>
              {isLoading ? <Spinner size="sm" /> : <>Sign in <ArrowRight size={15} /></>}
            </motion.button>
          </form>

          <div className="mt-6 pt-6" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-sm text-center" style={{ color: 'var(--text-secondary)' }}>
              New vendor?{' '}
              <Link href="/auth/register"
                className="font-600" style={{ color: 'var(--brand-light)' }}>
                Register your restaurant
              </Link>
            </p>
          </div>

          <p className="text-center text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
            Customer? Download the{' '}
            <span style={{ color: 'var(--brand-light)' }}>Mzansi Eats app</span>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
