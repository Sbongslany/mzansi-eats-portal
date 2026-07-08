'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChefHat, Store, MapPin, Clock, Truck,
  CheckCircle, ArrowRight, ArrowLeft, Loader2,
} from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AxiosError } from 'axios'

// SA provinces
const PROVINCES = [
  'Eastern Cape','Free State','Gauteng','KwaZulu-Natal',
  'Limpopo','Mpumalanga','North West','Northern Cape','Western Cape',
]

interface FormState {
  name: string; description: string; phone: string; email: string
  address_line1: string; city: string; province: string; postal_code: string
  latitude: number; longitude: number
  delivery_radius_km: number; min_order_amount: number; avg_prep_time_mins: number
}

const INITIAL: FormState = {
  name: '', description: '', phone: '', email: '',
  address_line1: '', city: '', province: 'Gauteng', postal_code: '',
  latitude: -26.2041, longitude: 28.0473,       // Default: Johannesburg
  delivery_radius_km: 5, min_order_amount: 50, avg_prep_time_mins: 25,
}

const STEPS = [
  { title: 'Restaurant details',    icon: Store   },
  { title: 'Location',              icon: MapPin  },
  { title: 'Delivery preferences',  icon: Truck   },
  { title: 'You\'re all set!',      icon: CheckCircle },
]

export default function VendorOnboarding() {
  const router  = useRouter()
  const { user } = useAuthStore()
  const [step,    setStep]    = useState(0)
  const [form,    setForm]    = useState<FormState>({ ...INITIAL, email: user?.email ?? '', phone: user?.phone ?? '' })
  const [saving,  setSaving]  = useState(false)
  const [done,    setDone]    = useState(false)

  function set<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function next() { setStep(s => Math.min(s + 1, STEPS.length - 2)) }
  function back() { setStep(s => Math.max(s - 1, 0)) }

  function validateStep(): boolean {
    if (step === 0) {
      if (!form.name.trim())  { toast.error('Restaurant name is required'); return false }
      if (!form.phone.trim()) { toast.error('Phone number is required');    return false }
      if (!form.email.trim()) { toast.error('Email is required');           return false }
    }
    if (step === 1) {
      if (!form.address_line1.trim()) { toast.error('Address is required'); return false }
      if (!form.city.trim())          { toast.error('City is required');    return false }
    }
    return true
  }

  async function submit() {
    if (!validateStep()) return
    setSaving(true)
    try {
      await api.post('/vendor/restaurant', form)
      setDone(true)
      setStep(3)
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      toast.error(e.response?.data?.error ?? 'Failed to register restaurant')
    } finally { setSaving(false) }
  }

  const slideVariants = {
    enter:  (dir: number) => ({ x: dir > 0 ?  60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:   (dir: number) => ({ x: dir > 0 ? -60 :  60, opacity: 0 }),
  }
  const [direction, setDirection] = useState(1)

  function goNext() { if (!validateStep()) return; setDirection(1); next() }
  function goBack() { setDirection(-1); back() }

  return (
    <div className="min-h-screen flex noise" style={{ background: 'var(--surface-0)' }}>

      {/* Left progress panel */}
      <div className="hidden lg:flex flex-col justify-between w-72 shrink-0 p-10"
        style={{ background: 'var(--surface-1)', borderRight: '1px solid var(--border)' }}>

        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-9 h-9 rounded-xl brand-gradient flex items-center justify-center glow-brand">
              <ChefHat size={18} color="white" />
            </div>
            <p className="font-display font-800">Mzansi Eats</p>
          </div>

          <h2 className="font-display text-2xl font-800 mb-2">Set up your<br />restaurant</h2>
          <p className="text-sm mb-10" style={{ color: 'var(--text-secondary)' }}>
            Just a few steps to get your restaurant listed on the platform.
          </p>

          <div className="space-y-3">
            {STEPS.map((s, i) => {
              const isComplete = i < step || done
              const isCurrent  = i === step && !done
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all"
                    style={{
                      background: isComplete ? 'var(--success)' : isCurrent ? 'var(--brand)' : 'var(--surface-3)',
                      border: isCurrent ? '2px solid rgba(230,57,70,0.4)' : '1px solid var(--border)',
                    }}>
                    {isComplete
                      ? <CheckCircle size={14} color="white" />
                      : <s.icon size={14} color={isCurrent ? 'white' : 'var(--text-muted)'} />}
                  </div>
                  <span className="text-sm font-500"
                    style={{ color: isCurrent ? 'var(--text-primary)' : isComplete ? 'var(--success)' : 'var(--text-muted)' }}>
                    {s.title}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Your listing will be reviewed before going live — usually within 24 hours.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-hidden">
        <div className="w-full max-w-lg">

          {/* Mobile step indicator */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            {STEPS.map((_, i) => (
              <div key={i} className="h-1.5 flex-1 rounded-full transition-all"
                style={{ background: i <= step ? 'var(--brand)' : 'var(--surface-3)' }} />
            ))}
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            {/* ── Step 0: Restaurant details ─────────────────────────────── */}
            {step === 0 && (
              <motion.div key="step0" custom={direction} variants={slideVariants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-800 mb-1">Restaurant details</h2>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Tell customers about your restaurant.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                    style={{ color: 'var(--text-muted)' }}>Restaurant Name *</label>
                  <input className="input" placeholder="e.g. Kota Town, Mama's Kitchen"
                    value={form.name} onChange={e => set('name', e.target.value)} />
                </div>

                <div>
                  <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                    style={{ color: 'var(--text-muted)' }}>Description</label>
                  <textarea className="input resize-none" rows={3}
                    placeholder="What makes your food special? Describe your menu, style, or story…"
                    value={form.description} onChange={e => set('description', e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                      style={{ color: 'var(--text-muted)' }}>Phone *</label>
                    <input type="tel" className="input" placeholder="0831234567"
                      value={form.phone} onChange={e => set('phone', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                      style={{ color: 'var(--text-muted)' }}>Email *</label>
                    <input type="email" className="input" placeholder="restaurant@email.com"
                      value={form.email} onChange={e => set('email', e.target.value)} />
                  </div>
                </div>

                <button className="btn-primary w-full justify-center" onClick={goNext}>
                  Continue <ArrowRight size={15} />
                </button>
              </motion.div>
            )}

            {/* ── Step 1: Location ───────────────────────────────────────── */}
            {step === 1 && (
              <motion.div key="step1" custom={direction} variants={slideVariants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-800 mb-1">Your location</h2>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Where is your restaurant based?
                  </p>
                </div>

                <div>
                  <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                    style={{ color: 'var(--text-muted)' }}>Street Address *</label>
                  <input className="input" placeholder="12 Vilakazi Street"
                    value={form.address_line1} onChange={e => set('address_line1', e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                      style={{ color: 'var(--text-muted)' }}>City *</label>
                    <input className="input" placeholder="Soweto"
                      value={form.city} onChange={e => set('city', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                      style={{ color: 'var(--text-muted)' }}>Province *</label>
                    <select className="input" value={form.province}
                      onChange={e => set('province', e.target.value)}>
                      {PROVINCES.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                    style={{ color: 'var(--text-muted)' }}>Postal Code</label>
                  <input className="input" placeholder="1804"
                    value={form.postal_code} onChange={e => set('postal_code', e.target.value)} />
                </div>

                <div className="p-3 rounded-lg text-xs"
                  style={{ background: 'var(--surface-3)', color: 'var(--text-muted)' }}>
                  📍 GPS coordinates are set to Johannesburg by default. You can update them precisely from the Restaurant settings page after approval.
                </div>

                <div className="flex gap-3">
                  <button className="btn-ghost flex-1 justify-center" onClick={goBack}>
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button className="btn-primary flex-1 justify-center" onClick={goNext}>
                    Continue <ArrowRight size={15} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Delivery preferences ──────────────────────────── */}
            {step === 2 && (
              <motion.div key="step2" custom={direction} variants={slideVariants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-800 mb-1">Delivery preferences</h2>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Set your delivery radius and order limits. You can change these anytime.
                  </p>
                </div>

                {[
                  {
                    label: 'Delivery Radius (km)',
                    field: 'delivery_radius_km' as const,
                    icon: Truck, min: 1, max: 50, step: 1,
                    hint: 'How far will you deliver?',
                  },
                  {
                    label: 'Minimum Order Amount (R)',
                    field: 'min_order_amount' as const,
                    icon: Store, min: 0, max: 500, step: 10,
                    hint: 'Leave 0 for no minimum',
                  },
                  {
                    label: 'Average Prep Time (minutes)',
                    field: 'avg_prep_time_mins' as const,
                    icon: Clock, min: 5, max: 120, step: 5,
                    hint: 'How long does it take to prepare an order?',
                  },
                ].map(({ label, field, icon: Icon, min, max, step: s, hint }) => (
                  <div key={field}>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-600 uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}>{label}</label>
                      <span className="font-display font-700 text-lg"
                        style={{ color: 'var(--brand-light)' }}>
                        {field === 'min_order_amount' ? `R${form[field]}` : form[field]}{field === 'delivery_radius_km' ? ' km' : field === 'avg_prep_time_mins' ? ' min' : ''}
                      </span>
                    </div>
                    <div className="relative">
                      <input type="range" min={min} max={max} step={s}
                        value={form[field] as number}
                        onChange={e => set(field, parseInt(e.target.value))}
                        className="w-full h-2 rounded-full appearance-none cursor-pointer"
                        style={{ accentColor: 'var(--brand)' }} />
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{hint}</p>
                  </div>
                ))}

                <div className="flex gap-3 pt-2">
                  <button className="btn-ghost flex-1 justify-center" onClick={goBack}>
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button className="btn-primary flex-1 justify-center"
                    onClick={submit} disabled={saving}>
                    {saving
                      ? <><Loader2 size={15} className="animate-spin" /> Submitting…</>
                      : <>Submit for Review <ArrowRight size={15} /></>}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Step 3: Success ────────────────────────────────────────── */}
            {step === 3 && done && (
              <motion.div key="step3"
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, type: 'spring' }}
                className="text-center space-y-6">

                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2, bounce: 0.5 }}
                  className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
                  style={{ background: 'rgba(34,197,94,0.1)', border: '2px solid rgba(34,197,94,0.3)' }}>
                  <CheckCircle size={40} style={{ color: 'var(--success)' }} />
                </motion.div>

                <div>
                  <h2 className="font-display text-3xl font-800 mb-2">Application submitted!</h2>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Your restaurant <strong>{form.name}</strong> has been submitted for review.
                    We&apos;ll email you within 24 hours once it&apos;s approved.
                  </p>
                </div>

                <div className="p-4 rounded-xl text-left space-y-2"
                  style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                  <p className="text-sm font-600 mb-3">What happens next?</p>
                  {[
                    '📋 Our team reviews your application',
                    '✅ We approve and activate your restaurant',
                    '📧 You receive an email confirmation',
                    '🍔 Customers can start ordering from you!',
                  ].map((t, i) => (
                    <motion.p key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.1 }}
                      className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {t}
                    </motion.p>
                  ))}
                </div>

                <button className="btn-primary w-full justify-center"
                  onClick={() => router.push('/vendor/dashboard')}>
                  Go to Dashboard <ArrowRight size={15} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
