'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { PromoCode } from '@/types'
import { formatDate } from '@/lib/utils'
import { Tag, Plus, XCircle, Percent, DollarSign } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import Modal from '@/components/ui/Modal'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'

interface PromoForm {
  code: string; description: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number; min_order_amount: number
  max_discount_amount: number; max_uses: number; expires_at: string
}

const DEFAULT_FORM: PromoForm = {
  code: '', description: '', discount_type: 'percentage',
  discount_value: 0, min_order_amount: 0,
  max_discount_amount: 0, max_uses: 0, expires_at: '',
}

export default function AdminPromos() {
  const [modal, setModal]   = useState(false)
  const [form, setForm]     = useState<PromoForm>(DEFAULT_FORM)
  const [saving, setSaving] = useState(false)

  // Backend: GET /admin/promo-codes → { success, message, data: PromoCode[] }
  const { data: promos, loading, refetch } = useQuery<PromoCode[]>('/admin/promo-codes')

  function set<K extends keyof PromoForm>(field: K, value: PromoForm[K]) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function create() {
    if (!form.code.trim())      { toast.error('Code is required');            return }
    if (!form.discount_value)   { toast.error('Discount value is required');  return }
    setSaving(true)
    try {
      await api.post('/admin/promo-codes', {
        ...form,
        expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
      })
      toast.success(`Promo code ${form.code} created!`)
      setModal(false); setForm(DEFAULT_FORM); refetch()
    } catch { toast.error('Failed to create promo code') }
    finally { setSaving(false) }
  }

  async function deactivate(id: string, code: string) {
    if (!confirm(`Deactivate promo code "${code}"?`)) return
    try {
      await api.delete(`/admin/promo-codes/${id}`)
      toast.success('Promo code deactivated')
      refetch()
    } catch { toast.error('Failed to deactivate') }
  }

  return (
    <DashboardLayout title="Promo Codes" subtitle="Create and manage discount codes"
      requiredRoles={['admin', 'super_admin']}>

      <div className="flex items-center justify-between mb-6">
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {(promos ?? []).length} codes total
        </p>
        <button className="btn-primary" onClick={() => setModal(true)}>
          <Plus size={14} /> Create Promo Code
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : !(promos ?? []).length ? (
        <EmptyState icon={Tag} title="No promo codes yet"
          description="Create your first promo code to offer discounts."
          action={
            <button className="btn-primary" onClick={() => setModal(true)}>
              <Plus size={14} /> Create Code
            </button>
          } />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {(promos ?? []).map((promo, i) => (
              <motion.div key={promo.id}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card card-hover p-5"
                style={{ opacity: promo.is_active ? 1 : 0.55 }}>

                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: 'var(--brand-glow)', border: '1px solid rgba(230,57,70,0.2)' }}>
                      {promo.discount_type === 'percentage'
                        ? <Percent size={14} style={{ color: 'var(--brand-light)' }} />
                        : <DollarSign size={14} style={{ color: 'var(--brand-light)' }} />}
                    </div>
                    <div>
                      <p className="font-display font-700 text-base tracking-wider">{promo.code}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {promo.discount_type === 'percentage'
                          ? `${promo.discount_value}% off`
                          : `R${promo.discount_value} off`}
                      </p>
                    </div>
                  </div>
                  {!promo.is_active && (
                    <span className="badge border text-xs bg-gray-500/10 text-gray-400 border-gray-500/20">
                      Inactive
                    </span>
                  )}
                </div>

                {promo.description && (
                  <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                    {promo.description}
                  </p>
                )}

                <div className="space-y-1 text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                  {promo.min_order_amount > 0 && <p>Min order: R{promo.min_order_amount}</p>}
                  {promo.max_discount_amount > 0 && <p>Max discount: R{promo.max_discount_amount}</p>}
                  <p>Used: {promo.used_count}{promo.max_uses > 0 ? ` / ${promo.max_uses}` : ' times'}</p>
                  {promo.expires_at && <p>Expires: {formatDate(promo.expires_at)}</p>}
                </div>

                {promo.max_uses > 0 && (
                  <div className="mb-4">
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-4)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((promo.used_count / promo.max_uses) * 100, 100)}%` }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                        className="h-full rounded-full"
                        style={{ background: promo.used_count >= promo.max_uses ? 'var(--danger)' : 'var(--brand)' }} />
                    </div>
                  </div>
                )}

                {promo.is_active && (
                  <button onClick={() => deactivate(promo.id, promo.code)}
                    className="btn-ghost w-full justify-center py-2 text-xs"
                    style={{ color: 'var(--danger)' }}>
                    <XCircle size={13} /> Deactivate
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create modal */}
      <Modal open={modal} onClose={() => { setModal(false); setForm(DEFAULT_FORM) }}
        title="Create Promo Code" size="lg">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Code *</label>
            <input className="input uppercase tracking-widest" placeholder="e.g. MZANSI20"
              value={form.code}
              onChange={e => set('code', e.target.value.toUpperCase())} />
          </div>
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Discount Type *</label>
            <select className="input" value={form.discount_type}
              onChange={e => set('discount_type', e.target.value as 'percentage' | 'fixed')}>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (R)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>
              Value * ({form.discount_type === 'percentage' ? '%' : 'R'})
            </label>
            <input type="number" min={0} className="input" placeholder="0"
              value={form.discount_value || ''}
              onChange={e => set('discount_value', parseFloat(e.target.value) || 0)} />
          </div>
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Min Order (R)</label>
            <input type="number" min={0} className="input" placeholder="0"
              value={form.min_order_amount || ''}
              onChange={e => set('min_order_amount', parseFloat(e.target.value) || 0)} />
          </div>
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Max Discount (R)</label>
            <input type="number" min={0} className="input" placeholder="0 = unlimited"
              value={form.max_discount_amount || ''}
              onChange={e => set('max_discount_amount', parseFloat(e.target.value) || 0)} />
          </div>
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Max Uses (0 = unlimited)</label>
            <input type="number" min={0} className="input" placeholder="0"
              value={form.max_uses || ''}
              onChange={e => set('max_uses', parseInt(e.target.value) || 0)} />
          </div>
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Expiry Date</label>
            <input type="datetime-local" className="input"
              value={form.expires_at}
              onChange={e => set('expires_at', e.target.value)} />
          </div>
          <div className="col-span-2">
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Description</label>
            <input className="input" placeholder="Optional – shown to customers"
              value={form.description}
              onChange={e => set('description', e.target.value)} />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button className="btn-primary flex-1 justify-center" onClick={create} disabled={saving}>
            {saving ? <Spinner size="sm" /> : <><Tag size={14} /> Create Code</>}
          </button>
          <button className="btn-ghost" onClick={() => { setModal(false); setForm(DEFAULT_FORM) }}>
            Cancel
          </button>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
