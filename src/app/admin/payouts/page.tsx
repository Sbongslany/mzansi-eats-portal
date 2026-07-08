'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { formatRand } from '@/lib/utils'
import { Wallet, Send, RefreshCw, Store, Truck } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { AxiosError } from 'axios'

// /admin/restaurants → Paginated data: RestaurantItem[]
interface RestaurantItem { id: string; name: string; city: string; status: string }

export default function AdminPayouts() {
  const [tab, setTab]         = useState<'vendor' | 'driver'>('vendor')
  const [modal, setModal]     = useState(false)
  const [restId, setRestId]   = useState('')
  const [periodStart, setPeriodStart] = useState('')
  const [periodEnd, setPeriodEnd]     = useState('')
  const [creating, setCreating]       = useState(false)
  const [processing, setProcessing]   = useState(false)

  // Backend: Paginated → { success, data: RestaurantItem[], meta }
  const { data: restaurants } =
    useQuery<RestaurantItem[]>('/admin/restaurants?status=approved&limit=200')

  async function createPayout() {
    if (!restId || !periodStart || !periodEnd) {
      toast.error('All fields are required'); return
    }
    setCreating(true)
    try {
      const res = await api.post(`/admin/payouts/vendor/${restId}`, {
        period_start: new Date(periodStart).toISOString(),
        period_end:   new Date(periodEnd).toISOString(),
      })
      // res.data = { success, message, data: { id, amount, reference } }
      const amount = res.data.data?.amount ?? 0
      toast.success(`Payout of ${formatRand(amount)} initiated!`)
      setModal(false); setRestId(''); setPeriodStart(''); setPeriodEnd('')
    } catch (err) {
      const e = err as AxiosError<{ error: string }>
      toast.error(e.response?.data?.error ?? 'No earnings found for this period')
    } finally { setCreating(false) }
  }

  async function processWithdrawals() {
    setProcessing(true)
    try {
      const res = await api.post('/admin/payouts/driver/process')
      const count = res.data.data?.count ?? 0
      toast.success(`${count} withdrawal${count !== 1 ? 's' : ''} queued for processing`)
    } catch { toast.error('Failed to process withdrawals') }
    finally { setProcessing(false) }
  }

  const approvedRestaurants = (restaurants ?? []).filter(r => r.status === 'approved')

  return (
    <DashboardLayout title="Payouts" subtitle="Manage vendor and driver payments"
      requiredRoles={['admin', 'super_admin']}>

      {/* Tabs */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex gap-1 p-1 rounded-xl"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          {(['vendor', 'driver'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="relative px-5 py-2 rounded-lg text-sm font-500 capitalize transition-colors"
              style={{ color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              {tab === t && (
                <motion.div layoutId="ptab" className="absolute inset-0 rounded-lg"
                  style={{ background: 'var(--surface-4)' }} />
              )}
              <span className="relative flex items-center gap-2">
                {t === 'vendor'
                  ? <><Store size={14} /> Vendor Payouts</>
                  : <><Truck size={14} /> Driver Withdrawals</>}
              </span>
            </button>
          ))}
        </div>

        {tab === 'vendor' ? (
          <button className="btn-primary ml-auto" onClick={() => setModal(true)}>
            <Send size={14} /> Create Payout
          </button>
        ) : (
          <button className="btn-primary ml-auto" onClick={processWithdrawals} disabled={processing}>
            {processing ? <Spinner size="sm" /> : <><RefreshCw size={14} /> Process Withdrawals</>}
          </button>
        )}
      </div>

      {/* Vendor panel */}
      {tab === 'vendor' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Total Paid Out',  value: 'R 0', sub: 'All time',          icon: Wallet     },
              { label: 'This Month',      value: 'R 0', sub: 'Processed',          icon: Send       },
              { label: 'Pending',         value: '0',   sub: 'Awaiting processing', icon: RefreshCw },
            ].map(({ label, value, sub, icon: Icon }, i) => (
              <motion.div key={label}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }} className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-600 uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}>{label}</p>
                  <Icon size={16} style={{ color: 'var(--text-muted)' }} />
                </div>
                <p className="font-display text-2xl font-800">{value}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-8 flex flex-col items-center justify-center text-center">
            <Wallet size={40} className="mb-4" style={{ color: 'var(--text-muted)' }} />
            <p className="font-display font-700 text-base mb-2">Create a Vendor Payout</p>
            <p className="text-sm mb-4 max-w-sm" style={{ color: 'var(--text-muted)' }}>
              Select a restaurant and date range. The payout amount is automatically
              calculated from delivered orders minus the platform commission.
            </p>
            <button className="btn-primary" onClick={() => setModal(true)}>
              <Send size={14} /> Create Payout
            </button>
          </motion.div>
        </div>
      )}

      {/* Driver panel */}
      {tab === 'driver' && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="card p-8 flex flex-col items-center justify-center text-center">
          <Truck size={40} className="mb-4" style={{ color: 'var(--text-muted)' }} />
          <p className="font-display font-700 text-base mb-2">Driver Withdrawal Requests</p>
          <p className="text-sm mb-4 max-w-sm" style={{ color: 'var(--text-muted)' }}>
            Process all pending driver withdrawal requests at once. Funds are already
            held in driver wallets – this marks them as processing for bank transfer.
          </p>
          <button className="btn-primary" onClick={processWithdrawals} disabled={processing}>
            {processing
              ? <Spinner size="sm" />
              : <><RefreshCw size={14} /> Process All Pending</>}
          </button>
        </motion.div>
      )}

      {/* Create payout modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Create Vendor Payout">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Restaurant *</label>
            <select className="input" value={restId} onChange={e => setRestId(e.target.value)}>
              <option value="">Select restaurant…</option>
              {approvedRestaurants.map(r => (
                <option key={r.id} value={r.id}>{r.name} – {r.city}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                style={{ color: 'var(--text-muted)' }}>Period Start *</label>
              <input type="date" className="input" value={periodStart}
                onChange={e => setPeriodStart(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                style={{ color: 'var(--text-muted)' }}>Period End *</label>
              <input type="date" className="input" value={periodEnd}
                onChange={e => setPeriodEnd(e.target.value)} />
            </div>
          </div>
          <p className="text-xs p-3 rounded-lg" style={{ background: 'var(--surface-3)', color: 'var(--text-muted)' }}>
            Amount = sum of (total_amount − commission) for all delivered orders in the period.
          </p>
          <div className="flex gap-3">
            <button className="btn-primary flex-1 justify-center"
              onClick={createPayout} disabled={creating}>
              {creating ? <Spinner size="sm" /> : <><Send size={14} /> Create Payout</>}
            </button>
            <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
