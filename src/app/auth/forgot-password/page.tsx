'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ChefHat, Mail, ArrowRight, ArrowLeft } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AxiosError } from 'axios'
import Spinner from '@/components/ui/Spinner'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent]     = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true)
      toast.success('Reset code sent if this email exists')
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      toast.error(e.response?.data?.error ?? 'Failed to send reset code')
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

        {!sent ? (
          <>
            <h1 className="font-display text-3xl font-800 mb-1">Forgot password?</h1>
            <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
              Enter your email and we&apos;ll send you a reset code.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                  style={{ color: 'var(--text-muted)' }}>Email</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }} />
                  <input required type="email" value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input pl-9" placeholder="you@restaurant.co.za" />
                </div>
              </div>
              <motion.button type="submit"
                className="btn-primary w-full justify-center"
                whileTap={{ scale: 0.98 }} disabled={loading}>
                {loading ? <Spinner size="sm" /> : <>Send Reset Code <ArrowRight size={15} /></>}
              </motion.button>
            </form>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'var(--brand-glow)', border: '1px solid rgba(230,57,70,0.2)' }}>
              <Mail size={28} style={{ color: 'var(--brand-light)' }} />
            </div>
            <h2 className="font-display text-2xl font-700 mb-2">Code sent!</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Check your email for the reset code then click below.
            </p>
            <button
              onClick={() => router.push(`/auth/verify?email=${encodeURIComponent(email)}&purpose=reset`)}
              className="btn-primary w-full justify-center">
              Enter Reset Code <ArrowRight size={15} />
            </button>
          </motion.div>
        )}

        <div className="mt-6 text-center">
          <Link href="/auth/login"
            className="flex items-center justify-center gap-2 text-sm"
            style={{ color: 'var(--text-secondary)' }}>
            <ArrowLeft size={14} /> Back to sign in
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
