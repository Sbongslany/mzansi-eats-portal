'use client'
import { useState, useRef, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { ChefHat, Mail, ArrowRight, RotateCcw } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AxiosError } from 'axios'
import Spinner from '@/components/ui/Spinner'

function VerifyForm() {
  const router       = useRouter()
  const params       = useSearchParams()
  const email        = params.get('email') ?? ''
  const purpose      = params.get('purpose') ?? 'verify'   // 'verify' | 'reset'

  const [otp, setOtp]         = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  function handleChange(i: number, val: string) {
    // Accept paste of full 6-digit code
    if (val.length === 6 && /^\d{6}$/.test(val)) {
      const arr = val.split('')
      setOtp(arr)
      inputs.current[5]?.focus()
      return
    }
    if (!/^\d?$/.test(val)) return
    const next = [...otp]
    next[i] = val
    setOtp(next)
    if (val && i < 5) inputs.current[i + 1]?.focus()
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      inputs.current[i - 1]?.focus()
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const code = otp.join('')
    if (code.length < 6) { toast.error('Enter the full 6-digit code'); return }

    setLoading(true)
    try {
      if (purpose === 'verify') {
        await api.post('/auth/verify-email', { email, otp: code })
        toast.success('Email verified! Please sign in.')
        router.push('/auth/login')
      } else {
        // For password reset flow — redirect with code in query
        router.push(`/auth/reset-password?email=${encodeURIComponent(email)}&otp=${code}`)
      }
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      toast.error(e.response?.data?.error ?? 'Invalid or expired code')
      setOtp(['', '', '', '', '', ''])
      inputs.current[0]?.focus()
    } finally { setLoading(false) }
  }

  async function resend() {
    if (countdown > 0) return
    setResending(true)
    try {
      await api.post('/auth/forgot-password', { email })
      toast.success('A new code has been sent to your email')
      setCountdown(60)
      setOtp(['', '', '', '', '', ''])
      inputs.current[0]?.focus()
    } catch {
      toast.error('Failed to resend code')
    } finally { setResending(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 noise"
      style={{ background: 'var(--surface-0)' }}>

      <div className="fixed -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: 'var(--brand)' }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-sm text-center">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center glow-brand">
            <ChefHat size={20} color="white" />
          </div>
        </div>

        {/* Email icon */}
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ background: 'var(--brand-glow)', border: '1px solid rgba(230,57,70,0.2)' }}>
          <Mail size={28} style={{ color: 'var(--brand-light)' }} />
        </motion.div>

        <h1 className="font-display text-3xl font-800 mb-2">Check your email</h1>
        <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
          We sent a 6-digit code to
        </p>
        <p className="text-sm font-600 mb-8" style={{ color: 'var(--brand-light)' }}>{email}</p>

        <form onSubmit={handleSubmit}>
          {/* OTP inputs */}
          <div className="flex gap-3 justify-center mb-6">
            {otp.map((digit, i) => (
              <motion.input
                key={i}
                ref={el => { inputs.current[i] = el }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                type="text" inputMode="numeric" maxLength={6}
                value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                onFocus={e => e.target.select()}
                className="w-12 h-14 text-center text-xl font-700 rounded-xl transition-all outline-none"
                style={{
                  background: 'var(--surface-3)',
                  border: `2px solid ${digit ? 'var(--brand)' : 'var(--border)'}`,
                  color: 'var(--text-primary)',
                  boxShadow: digit ? '0 0 0 3px var(--brand-glow)' : 'none',
                }}
              />
            ))}
          </div>

          <motion.button type="submit"
            className="btn-primary w-full justify-center"
            whileTap={{ scale: 0.98 }} disabled={loading}>
            {loading
              ? <Spinner size="sm" />
              : <>{purpose === 'verify' ? 'Verify Email' : 'Continue'} <ArrowRight size={15} /></>}
          </motion.button>
        </form>

        {/* Resend */}
        <div className="mt-6">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Didn&apos;t receive it?{' '}
          </p>
          <button
            onClick={resend}
            disabled={resending || countdown > 0}
            className="text-sm font-600 mt-1 flex items-center gap-1.5 mx-auto transition-colors disabled:opacity-50"
            style={{ color: 'var(--brand-light)' }}>
            {resending
              ? <Spinner size="sm" />
              : <RotateCcw size={14} />}
            {countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default function VerifyPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  )
}
