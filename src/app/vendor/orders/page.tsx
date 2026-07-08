'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { Order } from '@/types'
import { formatRand, formatRelative, ORDER_STATUS_COLOR } from '@/lib/utils'
import { ShoppingBag, CheckCircle, Clock, ChefHat } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import Modal from '@/components/ui/Modal'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const TABS = [
  { label: 'All' },
  { label: 'Pending',   status: 'pending'   },
  { label: 'Accepted',  status: 'accepted'  },
  { label: 'Preparing', status: 'preparing' },
  { label: 'Ready',     status: 'ready'     },
  { label: 'Delivered', status: 'delivered' },
  { label: 'Cancelled', status: 'cancelled' },
]

export default function VendorOrders() {
  const [tab, setTab]           = useState(0)
  const [selected, setSelected] = useState<Order | null>(null)
  const [acting, setActing]     = useState(false)

  const statusParam = TABS[tab].status ? `&status=${TABS[tab].status}` : ''
  // Backend: Paginated → { success, data: Order[], meta }
  const { data, loading, refetch } = useQuery<Order[]>(
    `/vendor/orders?limit=50${statusParam}`, [tab]
  )
  const orders = data ?? []

  async function accept(id: string) {
    setActing(true)
    try {
      await api.patch(`/vendor/orders/${id}/accept`)
      toast.success('Order accepted!')
      refetch(); setSelected(null)
    } catch { toast.error('Failed to accept order') }
    finally { setActing(false) }
  }

  async function updateStatus(id: string, status: string) {
    setActing(true)
    try {
      await api.patch(`/vendor/orders/${id}/status`, { status })
      toast.success(`Order marked as ${status}`)
      refetch(); setSelected(null)
    } catch { toast.error('Failed to update') }
    finally { setActing(false) }
  }

  return (
    <DashboardLayout title="Orders" subtitle="Manage incoming orders" requiredRoles={['vendor']}>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl mb-6 overflow-x-auto"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setTab(i)}
            className="relative px-4 py-2 rounded-lg text-sm font-500 whitespace-nowrap transition-colors flex-shrink-0"
            style={{ color: tab === i ? 'var(--text-primary)' : 'var(--text-muted)' }}>
            {tab === i && (
              <motion.div layoutId="order-tab" className="absolute inset-0 rounded-lg"
                style={{ background: 'var(--surface-4)' }} />
            )}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : !orders.length ? (
        <EmptyState icon={ShoppingBag} title="No orders found"
          description="Orders will appear here when customers place them." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {orders.map((order, i) => (
              <motion.div key={order.id}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.04 }}
                className="card card-hover p-5 cursor-pointer"
                onClick={() => setSelected(order)}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-display font-700 text-sm">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {formatRelative(order.created_at)}
                    </p>
                  </div>
                  <span className={`badge border text-xs ${ORDER_STATUS_COLOR[order.status] ?? ''}`}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <p className="text-xs mb-3 truncate" style={{ color: 'var(--text-secondary)' }}>
                  📍 {order.delivery_address}
                </p>

                {(order.items ?? []).slice(0, 2).map(item => (
                  <div key={item.id} className="flex justify-between text-xs mb-1">
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {item.quantity}× {item.name}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>{formatRand(item.total_price)}</span>
                  </div>
                ))}
                {(order.items?.length ?? 0) > 2 && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    +{(order.items?.length ?? 0) - 2} more items
                  </p>
                )}

                <div className="flex items-center justify-between mt-4 pt-3"
                  style={{ borderTop: '1px solid var(--border)' }}>
                  <span className="font-display font-700">{formatRand(order.total_amount)}</span>
                  <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <Clock size={12} /> {order.estimated_time_mins}min
                  </div>
                </div>

                {order.status === 'pending' && (
                  <button onClick={e => { e.stopPropagation(); accept(order.id) }}
                    className="btn-primary w-full justify-center mt-3 text-xs py-2" disabled={acting}>
                    {acting ? <Spinner size="sm" /> : <><CheckCircle size={13} /> Accept Order</>}
                  </button>
                )}
                {order.status === 'accepted' && (
                  <button onClick={e => { e.stopPropagation(); updateStatus(order.id, 'preparing') }}
                    className="btn-primary w-full justify-center mt-3 text-xs py-2"
                    style={{ background: 'var(--info)' }} disabled={acting}>
                    {acting ? <Spinner size="sm" /> : <><ChefHat size={13} /> Start Preparing</>}
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button onClick={e => { e.stopPropagation(); updateStatus(order.id, 'ready') }}
                    className="btn-primary w-full justify-center mt-3 text-xs py-2"
                    style={{ background: 'var(--success)' }} disabled={acting}>
                    {acting ? <Spinner size="sm" /> : <><CheckCircle size={13} /> Mark Ready</>}
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Order detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}
        title={`Order #${selected?.id.slice(0, 8).toUpperCase()}`} size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className={`badge border ${ORDER_STATUS_COLOR[selected.status] ?? ''}`}>
                {selected.status.replace(/_/g, ' ')}
              </span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {formatRelative(selected.created_at)}
              </span>
            </div>

            <div className="p-3 rounded-lg" style={{ background: 'var(--surface-3)' }}>
              <p className="text-xs font-600 mb-1" style={{ color: 'var(--text-muted)' }}>DELIVERY ADDRESS</p>
              <p className="text-sm">{selected.delivery_address}</p>
            </div>

            <div>
              <p className="text-xs font-600 mb-3" style={{ color: 'var(--text-muted)' }}>ORDER ITEMS</p>
              <div className="space-y-2">
                {(selected.items ?? []).map(item => (
                  <div key={item.id} className="flex justify-between items-center p-3 rounded-lg"
                    style={{ background: 'var(--surface-3)' }}>
                    <div>
                      <p className="text-sm font-500">{item.quantity}× {item.name}</p>
                      {item.special_note && (
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          Note: {item.special_note}
                        </p>
                      )}
                    </div>
                    <p className="text-sm font-600">{formatRand(item.total_price)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
              {[
                { label: 'Subtotal',     value: formatRand(selected.subtotal)     },
                { label: 'Delivery fee', value: formatRand(selected.delivery_fee) },
                ...(selected.discount_amount > 0
                  ? [{ label: 'Discount', value: `-${formatRand(selected.discount_amount)}` }]
                  : []),
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                  <span>{value}</span>
                </div>
              ))}
              <div className="flex justify-between font-display font-700 text-base pt-2"
                style={{ borderTop: '1px solid var(--border)' }}>
                <span>Total</span>
                <span>{formatRand(selected.total_amount)}</span>
              </div>
            </div>

            {selected.special_note && (
              <div className="p-3 rounded-lg"
                style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <p className="text-xs font-600 text-yellow-400 mb-1">SPECIAL NOTE</p>
                <p className="text-sm">{selected.special_note}</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              {selected.status === 'pending' && (
                <button className="btn-primary flex-1 justify-center"
                  onClick={() => accept(selected.id)} disabled={acting}>
                  {acting ? <Spinner size="sm" /> : 'Accept Order'}
                </button>
              )}
              {selected.status === 'accepted' && (
                <button className="btn-primary flex-1 justify-center"
                  style={{ background: 'var(--info)' }}
                  onClick={() => updateStatus(selected.id, 'preparing')} disabled={acting}>
                  {acting ? <Spinner size="sm" /> : 'Start Preparing'}
                </button>
              )}
              {selected.status === 'preparing' && (
                <button className="btn-primary flex-1 justify-center"
                  style={{ background: 'var(--success)' }}
                  onClick={() => updateStatus(selected.id, 'ready')} disabled={acting}>
                  {acting ? <Spinner size="sm" /> : 'Mark Ready'}
                </button>
              )}
              <button className="btn-ghost" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  )
}
