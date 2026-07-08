'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ShieldCheck, Eye, EyeOff, ArrowRight, AlertTriangle, CheckCircle } from 'lucide-react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AxiosError } from 'axios'
import Spinner from '@/components/ui/Spinner'

// This page creates the first admin account.
// It registers as a vendor first (only allowed role via API),
// then uses a setup key to elevate the role to admin via a direct
// psql hint — OR we register directly and instruct the user on the
// one SQL command to run. Both paths shown.

export default function SetupPage() {
  const router = useRouter()
  const [step,     setStep]    = useState<'form' | 'done'>('form')
  const [loading,  setLoading] = useState(false)
  const [showPw,   setShowPw]  = useState(false)
  const [email,    setEmail]   = useState('')
  const [created,  setCreated] = useState('')

  const [form, setForm] = useState({
    first_name: 'Admin',
    last_name:  'Mzansi',
    email:      '',
    phone:      '0800000001',
    password:   '',
  })

  function set(field: keyof typeof form, val: string) {
    setForm(f => ({ ...f, [field]: val }))
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      // Register with vendor role (only allowed via API)
      // The SQL step below elevates to admin
      const res = await api.post('/auth/register', { ...form, role: 'vendor' })
      const userId = res.data.data?.user_id ?? ''
      setCreated(userId)
      setEmail(form.email)
      setStep('done')
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      toast.error(e.response?.data?.error ?? 'Failed to create account')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 noise"
      style={{ background: 'var(--surface-0)' }}>

      <div className="fixed -top-40 -right-40 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: 'var(--brand)' }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center glow-brand">
            <ShieldCheck size={20} color="white" />
          </div>
          <div>
            <p className="font-display font-800">Mzansi Eats</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Initial Setup</p>
          </div>
        </div>

        {/* Warning banner */}
        <div className="flex items-start gap-3 p-4 rounded-xl mb-6"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
          <AlertTriangle size={18} className="text-yellow-400 shrink-0 mt-0.5" />
          <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            <p className="font-600 text-yellow-400 mb-1">One-time setup</p>
            This page creates your first admin account. Delete or restrict access to
            <code className="px-1 py-0.5 rounded mx-1 text-xs"
              style={{ background: 'var(--surface-3)' }}>/setup</code>
            after completing this step.
          </div>
        </div>

        {step === 'form' ? (
          <>
            <h1 className="font-display text-2xl font-800 mb-1">Create admin account</h1>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              This creates the account, then one SQL command promotes it to admin.
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {(['first_name', 'last_name'] as const).map(f => (
                  <div key={f}>
                    <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                      style={{ color: 'var(--text-muted)' }}>
                      {f === 'first_name' ? 'First Name' : 'Last Name'}
                    </label>
                    <input required className="input" value={form[f]}
                      onChange={e => set(f, e.target.value)} />
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                  style={{ color: 'var(--text-muted)' }}>Email *</label>
                <input required type="email" className="input"
                  placeholder="admin@mzansieats.co.za"
                  value={form.email} onChange={e => set('email', e.target.value)} />
              </div>

              <div>
                <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                  style={{ color: 'var(--text-muted)' }}>Phone</label>
                <input type="tel" className="input"
                  value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>

              <div>
                <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                  style={{ color: 'var(--text-muted)' }}>Password *</label>
                <div className="relative">
                  <input required type={showPw ? 'text' : 'password'}
                    className="input pr-10" placeholder="Min 8 characters"
                    value={form.password} onChange={e => set('password', e.target.value)} />
                  <button type="button" onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <motion.button type="submit"
                className="btn-primary w-full justify-center"
                whileTap={{ scale: 0.98 }} disabled={loading}>
                {loading ? <Spinner size="sm" /> : <>Create Account <ArrowRight size={15} /></>}
              </motion.button>
            </form>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="space-y-5">

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'rgba(34,197,94,0.1)', border: '2px solid rgba(34,197,94,0.3)' }}>
                <CheckCircle size={24} style={{ color: 'var(--success)' }} />
              </div>
              <div>
                <h2 className="font-display font-700 text-xl">Account created!</h2>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{email}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl space-y-3"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <p className="text-sm font-600">
                Run this SQL to promote the account to admin:
              </p>
              <div className="p-3 rounded-lg overflow-x-auto"
                style={{ background: 'var(--surface-0)', border: '1px solid var(--border)' }}>
                <code className="text-sm text-green-400 whitespace-pre">{
`UPDATE users
SET role = 'admin',
    is_email_verified = TRUE,
    is_active = TRUE
WHERE email = '${email}';`
                }</code>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Run this in psql or any PostgreSQL client connected to your <strong>mzansi_eats</strong> database.
              </p>
            </div>

            {/* Step-by-step terminal instructions */}
            <div className="p-4 rounded-xl space-y-2"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <p className="text-sm font-600 mb-3">Quick terminal steps:</p>
              {[
                'sudo -u postgres psql',
                '\\c mzansi_eats',
                `UPDATE users SET role='admin', is_email_verified=TRUE WHERE email='${email}';`,
                '\\q',
              ].map((cmd, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-xs font-700 mt-0.5 shrink-0"
                    style={{ color: 'var(--brand-light)' }}>{i + 1}.</span>
                  <code className="text-xs break-all"
                    style={{ color: 'var(--text-secondary)' }}>{cmd}</code>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-lg text-xs"
              style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', color: 'var(--text-secondary)' }}>
              After running the SQL, come back and sign in at{' '}
              <strong style={{ color: 'var(--success)' }}>/auth/login</strong>{' '}
              with <strong>{email}</strong> and your password.
            </div>

            <button className="btn-primary w-full justify-center"
              onClick={() => router.push('/auth/login')}>
              Go to Sign In <ArrowRight size={15} />
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
