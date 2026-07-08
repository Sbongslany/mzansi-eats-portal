'use client'
import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ChefHat, Eye, EyeOff, ArrowRight, Lock } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AxiosError } from 'axios'
import Spinner from '@/components/ui/Spinner'

function ResetForm() {
  const router  = useRouter()
  const params  = useSearchParams()
  const email   = params.get('email') ?? ''
  const otp     = params.get('otp')   ?? ''

  const [password, setPassword]     = useState('')
  const [confirm,  setConfirm]      = useState('')
  const [showPw,   setShowPw]       = useState(false)
  const [loading,  setLoading]      = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) { toast.error('Password must be at least 8 characters'); return }
    if (password !== confirm) { toast.error('Passwords do not match'); return }

    setLoading(true)
    try {
      await api.post('/auth/reset-password', { email, otp, password })
      toast.success('Password reset! Please sign in with your new password.')
      router.push('/auth/login')
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      toast.error(e.response?.data?.error ?? 'Reset failed. The code may have expired.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 noise"
      style={{ background: 'var(--surface-0)' }}>

      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-sm">

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center glow-brand">
            <ChefHat size={20} color="white" />
          </div>
        </div>

        <h1 className="font-display text-3xl font-800 mb-1">Set new password</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
          Choose a strong password for your account.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: 'New Password',     value: password, setter: setPassword, placeholder: 'Min 8 characters' },
            { label: 'Confirm Password', value: confirm,  setter: setConfirm,  placeholder: 'Repeat password'  },
          ].map(({ label, value, setter, placeholder }) => (
            <div key={label}>
              <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                style={{ color: 'var(--text-muted)' }}>{label}</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }} />
                <input required type={showPw ? 'text' : 'password'}
                  value={value} onChange={e => setter(e.target.value)}
                  className="input pl-9 pr-10" placeholder={placeholder} />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          ))}

          <motion.button type="submit"
            className="btn-primary w-full justify-center mt-2"
            whileTap={{ scale: 0.98 }} disabled={loading}>
            {loading ? <Spinner size="sm" /> : <>Reset Password <ArrowRight size={15} /></>}
          </motion.button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/auth/login" className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Back to sign in
          </Link>
        </div>
      </motion.div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return <Suspense><ResetForm /></Suspense>
}
