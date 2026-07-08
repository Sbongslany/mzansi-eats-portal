'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ChefHat, Eye, EyeOff, ArrowRight, User, Mail, Phone, Lock } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AxiosError } from 'axios'
import Spinner from '@/components/ui/Spinner'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showPw,  setShowPw]  = useState(false)
  const [form, setForm] = useState({
    first_name: '', last_name: '',
    email: '', phone: '', password: '',
  })

  function set(field: keyof typeof form, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setLoading(true)
    try {
      await api.post('/auth/register', { ...form, role: 'vendor' })
      toast.success('Account created! Please check your email for a verification code.')
      // Pass email to verify page
      router.push(`/auth/verify?email=${encodeURIComponent(form.email)}&purpose=verify`)
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      toast.error(e.response?.data?.error ?? 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 noise"
      style={{ background: 'var(--surface-0)' }}>

      {/* Background glow */}
      <div className="fixed -top-40 -right-40 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: 'var(--brand)' }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center glow-brand">
            <ChefHat size={20} color="white" />
          </div>
          <div>
            <p className="font-display font-800">Mzansi Eats</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Vendor Portal</p>
          </div>
        </div>

        <h1 className="font-display text-3xl font-800 mb-1">Create your account</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
          Join as a vendor and start selling on Mzansi Eats
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name row */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'First Name', field: 'first_name' as const, placeholder: 'Sipho' },
              { label: 'Last Name',  field: 'last_name'  as const, placeholder: 'Dlamini' },
            ].map(({ label, field, placeholder }) => (
              <div key={field}>
                <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                  style={{ color: 'var(--text-muted)' }}>{label}</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }} />
                  <input required value={form[field]} onChange={e => set(field, e.target.value)}
                    className="input pl-9" placeholder={placeholder} />
                </div>
              </div>
            ))}
          </div>

          {/* Email */}
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Email</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }} />
              <input required type="email" value={form.email} onChange={e => set('email', e.target.value)}
                className="input pl-9" placeholder="you@restaurant.co.za" />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Phone</label>
            <div className="relative">
              <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }} />
              <input required type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                className="input pl-9" placeholder="0831234567" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }} />
              <input required type={showPw ? 'text' : 'password'}
                value={form.password} onChange={e => set('password', e.target.value)}
                className="input pl-9 pr-10" placeholder="Min 8 characters" />
              <button type="button" onClick={() => setShowPw(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}>
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <motion.button type="submit"
            className="btn-primary w-full justify-center mt-2"
            whileTap={{ scale: 0.98 }} disabled={loading}>
            {loading ? <Spinner size="sm" /> : <>Create Account <ArrowRight size={15} /></>}
          </motion.button>
        </form>

        <p className="text-center text-sm mt-6" style={{ color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link href="/auth/login" className="font-600" style={{ color: 'var(--brand-light)' }}>
            Sign in
          </Link>
        </p>

        <p className="text-center text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
          By registering, you agree to Mzansi Eats{' '}
          <span style={{ color: 'var(--brand-light)' }}>Terms & Conditions</span>
        </p>
      </motion.div>
    </div>
  )
}
