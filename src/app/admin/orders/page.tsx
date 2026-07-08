'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { formatRand, formatRelative, ORDER_STATUS_COLOR } from '@/lib/utils'
import { ShoppingBag, Search, XCircle, RefreshCw } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import Modal from '@/components/ui/Modal'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'

// /admin/orders/live → data: LiveOrder[]
interface LiveOrder {
  id: string; status: string; total_amount: number
  created_at: string; customer: string
  restaurant: string; delivery_address: string
}

// /admin/orders/refunds → data: RefundRequest[]
interface RefundRequest {
  order_id: string; amount: number; reason: string
  payment_reference: string; customer_email: string; cancelled_at: string
}

export default function AdminOrders() {
  const [tab, setTab]           = useState<'live' | 'refunds'>('live')
  const [search, setSearch]     = useState('')
  const [selected, setSelected] = useState<LiveOrder | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [acting, setActing]     = useState(false)

  const { data: liveOrders,   loading: lL, refetch: refetchLive }
    = useQuery<LiveOrder[]>('/admin/orders/live')
  const { data: refundOrders, loading: rL }
    = useQuery<RefundRequest[]>('/admin/orders/refunds')

  const live    = (liveOrders ?? []).filter(o =>
    !search ||
    o.id.toLowerCase().includes(search.toLowerCase()) ||
    (o.customer  ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (o.delivery_address ?? '').toLowerCase().includes(search.toLowerCase())
  )
  const refunds = refundOrders ?? []

  async function cancelOrder(id: string) {
    if (!cancelReason.trim()) { toast.error('Please provide a reason'); return }
    setActing(true)
    try {
      await api.delete(`/admin/orders/${id}`, { data: { reason: cancelReason } })
      toast.success('Order cancelled')
      refetchLive(); setSelected(null); setCancelReason('')
    } catch { toast.error('Failed to cancel order') }
    finally { setActing(false) }
  }

  return (
    <DashboardLayout title="Orders" subtitle="Monitor and manage all platform orders"
      requiredRoles={['admin', 'super_admin']}>

      {/* Tabs */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div className="flex gap-1 p-1 rounded-xl"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          {(['live', 'refunds'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="relative px-5 py-2 rounded-lg text-sm font-500 transition-colors"
              style={{ color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              {tab === t && (
                <motion.div layoutId="otab" className="absolute inset-0 rounded-lg"
                  style={{ background: 'var(--surface-4)' }} />
              )}
              <span className="relative flex items-center gap-2">
                {t === 'live' ? (
                  <>
                    <span className="w-2 h-2 rounded-full pulse-brand"
                      style={{ background: 'var(--brand)' }} />
                    Live Orders
                    {(liveOrders?.length ?? 0) > 0 && (
                      <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-700"
                        style={{ background: 'var(--brand)', color: 'white' }}>
                        {liveOrders?.length}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <RefreshCw size={13} /> Refund Requests
                    {refunds.length > 0 && (
                      <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-700"
                        style={{ background: 'var(--danger)', color: 'white' }}>
                        {refunds.length}
                      </span>
                    )}
                  </>
                )}
              </span>
            </button>
          ))}
        </div>

        {tab === 'live' && (
          <div className="relative ml-auto">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }} />
            <input className="input pl-9 py-2 text-sm h-9 w-56"
              placeholder="Search ID, customer or address…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        )}
      </div>

      {/* Live Orders */}
      {tab === 'live' && (
        lL ? <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        : !live.length
          ? <EmptyState icon={ShoppingBag} title="No live orders"
              description="All orders have been fulfilled." />
          : (
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Order', 'Customer', 'Restaurant', 'Status', 'Total', 'Time', 'Action'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-600 uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  <AnimatePresence>
                    {live.map((order, i) => (
                      <motion.tr key={order.id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-white/[0.02] transition-colors cursor-pointer"
                        onClick={() => setSelected(order)}>
                        <td className="px-5 py-4">
                          <p className="text-sm font-700">#{order.id.slice(0, 8).toUpperCase()}</p>
                        </td>
                        <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {order.customer || '—'}
                        </td>
                        <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {order.restaurant || '—'}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`badge border text-xs ${ORDER_STATUS_COLOR[order.status] ?? ''}`}>
                            {order.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm font-600">{formatRand(order.total_amount)}</td>
                        <td className="px-5 py-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                          {formatRelative(order.created_at)}
                        </td>
                        <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                          <button onClick={() => setSelected(order)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                            title="Cancel order" style={{ color: 'var(--danger)' }}>
                            <XCircle size={14} />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )
      )}

      {/* Refund Requests */}
      {tab === 'refunds' && (
        rL ? <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        : !refunds.length
          ? <EmptyState icon={RefreshCw} title="No refund requests"
              description="No cancelled paid orders pending." />
          : (
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Order', 'Customer', 'Amount', 'Reason', 'Reference', 'Cancelled'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-600 uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {refunds.map((r, i) => (
                    <motion.tr key={r.order_id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4 text-sm font-700">
                        #{r.order_id?.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {r.customer_email}
                      </td>
                      <td className="px-5 py-4 text-sm font-600" style={{ color: 'var(--danger)' }}>
                        {formatRand(r.amount)}
                      </td>
                      <td className="px-5 py-4 text-xs max-w-xs truncate"
                        style={{ color: 'var(--text-muted)' }} title={r.reason}>
                        {r.reason || '—'}
                      </td>
                      <td className="px-5 py-4 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                        {r.payment_reference || '—'}
                      </td>
                      <td className="px-5 py-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {formatRelative(r.cancelled_at)}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
      )}

      {/* Cancel modal */}
      <Modal
        open={!!selected && tab === 'live'}
        onClose={() => { setSelected(null); setCancelReason('') }}
        title={`Cancel Order #${selected?.id.slice(0, 8).toUpperCase()}`}
      >
        <div className="space-y-4">
          <div className="p-3 rounded-lg"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              This will cancel the order. If a payment was made it will be automatically refunded via Paystack.
            </p>
          </div>
          {selected && (
            <div className="grid grid-cols-2 gap-3 text-xs p-3 rounded-lg"
              style={{ background: 'var(--surface-3)' }}>
              <div>
                <p style={{ color: 'var(--text-muted)' }}>Customer</p>
                <p className="font-600 mt-0.5">{selected.customer || '—'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)' }}>Amount</p>
                <p className="font-600 mt-0.5">{formatRand(selected.total_amount)}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)' }}>Restaurant</p>
                <p className="font-600 mt-0.5">{selected.restaurant || '—'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)' }}>Status</p>
                <p className="font-600 mt-0.5 capitalize">{selected.status.replace(/_/g, ' ')}</p>
              </div>
            </div>
          )}
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Cancellation Reason *</label>
            <textarea className="input resize-none" rows={3}
              placeholder="e.g. Restaurant unable to fulfil order…"
              value={cancelReason} onChange={e => setCancelReason(e.target.value)} />
          </div>
          <div className="flex gap-3">
            <button
              className="btn-primary flex-1 justify-center"
              disabled={acting || !cancelReason.trim()}
              style={{ background: 'var(--danger)' }}
              onClick={() => selected && cancelOrder(selected.id)}>
              {acting ? <Spinner size="sm" /> : <><XCircle size={14} /> Cancel Order</>}
            </button>
            <button className="btn-ghost"
              onClick={() => { setSelected(null); setCancelReason('') }}>Back</button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
