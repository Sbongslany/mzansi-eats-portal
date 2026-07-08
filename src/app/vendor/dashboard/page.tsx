'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatCard from '@/components/ui/StatCard'
import { useQuery } from '@/hooks/useApi'
import { Analytics, Order } from '@/types'
import { formatRand, formatRelative, ORDER_STATUS_COLOR } from '@/lib/utils'
import { TrendingUp, ShoppingBag, Star, Clock, ToggleLeft, ToggleRight, AlertCircle } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'

interface RestaurantBasic { id: string; name: string; is_open: boolean }

const mockChart = [
  { day: 'Mon', sales: 1200 }, { day: 'Tue', sales: 1900 },
  { day: 'Wed', sales: 1400 }, { day: 'Thu', sales: 2800 },
  { day: 'Fri', sales: 3200 }, { day: 'Sat', sales: 4100 },
  { day: 'Sun', sales: 3600 },
]

export default function VendorDashboard() {
  const [toggling, setToggling] = useState(false)

  // Backend: GET /vendor/restaurant → { success, message, data: Restaurant }
  const { data: restaurant, refetch: refetchRest } =
    useQuery<RestaurantBasic>('/vendor/restaurant')

  // Backend: GET /vendor/restaurant/analytics → { success, message, data: Analytics }
  const { data: analytics, loading: aLoading } =
    useQuery<Analytics>('/vendor/restaurant/analytics')

  // Backend: GET /vendor/orders?limit=5 → { success, data: Order[], meta }
  const { data: orders, loading: oLoading } =
    useQuery<Order[]>('/vendor/orders?limit=5')

  async function handleToggle() {
    setToggling(true)
    try {
      const res = await api.patch('/vendor/restaurant/toggle-open')
      toast.success(res.data.message)
      refetchRest()
    } catch { toast.error('Failed to update status') }
    finally { setToggling(false) }
  }

  return (
    <DashboardLayout title="Dashboard" subtitle="Your restaurant at a glance" requiredRoles={['vendor']}>

      {/* Open/Closed toggle */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between p-4 rounded-xl mb-6"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="status-dot"
            style={{ background: restaurant?.is_open ? 'var(--success)' : 'var(--text-muted)' }} />
          <div>
            <p className="text-sm font-600">{restaurant?.name ?? 'Your Restaurant'}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {restaurant?.is_open ? 'Currently accepting orders' : 'Closed – not accepting orders'}
            </p>
          </div>
        </div>
        <button onClick={handleToggle} disabled={toggling}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-600 transition-all"
          style={{
            background: restaurant?.is_open ? 'var(--brand-glow)' : 'var(--surface-3)',
            color:      restaurant?.is_open ? 'var(--brand-light)' : 'var(--text-secondary)',
            border: `1px solid ${restaurant?.is_open ? 'rgba(230,57,70,0.2)' : 'var(--border)'}`,
          }}>
          {toggling ? <Spinner size="sm" />
            : restaurant?.is_open
              ? <><ToggleRight size={16} /> Open</>
              : <><ToggleLeft size={16} /> Closed</>}
        </button>
      </motion.div>

      {/* Stats */}
      {aLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 h-32"><div className="skeleton h-full rounded-lg" /></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard title="Today's Sales"  value={formatRand(analytics?.today_sales  ?? 0)} icon={TrendingUp} index={0} />
          <StatCard title="Weekly Sales"   value={formatRand(analytics?.weekly_sales ?? 0)} icon={TrendingUp} accent="var(--info)" index={1} />
          <StatCard title="Total Orders"   value={analytics?.total_orders ?? 0} icon={ShoppingBag} accent="var(--success)" index={2} />
          <StatCard title="Avg Rating"
            value={`${(analytics?.avg_rating ?? 0).toFixed(1)} ★`}
            sub={`${analytics?.total_reviews ?? 0} reviews`}
            icon={Star} accent="var(--warning)" index={3} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }} className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-700 text-base">Weekly Sales</h2>
            <Badge variant="muted">Last 7 days</Badge>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={mockChart}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#E63946" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#E63946" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `R${v}`} />
              <Tooltip
                contentStyle={{ background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                formatter={(v: unknown) => [formatRand(v as number), 'Sales']} />
              <Area type="monotone" dataKey="sales" stroke="#E63946" strokeWidth={2}
                fill="url(#salesGrad)" dot={false} activeDot={{ r: 4, fill: '#E63946' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Top items */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }} className="card p-5">
          <h2 className="font-display font-700 text-base mb-4">Top Items</h2>
          {(analytics?.top_items ?? []).length > 0 ? (
            <div className="space-y-3">
              {(analytics?.top_items ?? []).map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-700 shrink-0"
                    style={{
                      background: i === 0 ? 'var(--brand-glow)' : 'var(--surface-3)',
                      color:      i === 0 ? 'var(--brand-light)' : 'var(--text-muted)',
                    }}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-500 truncate">{item.name}</p>
                    <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ background: 'var(--surface-4)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.units_sold / (analytics?.top_items[0]?.units_sold || 1)) * 100}%` }}
                        transition={{ delay: 0.5 + i * 0.1, duration: 0.6 }}
                        className="h-full rounded-full" style={{ background: 'var(--brand)' }} />
                    </div>
                  </div>
                  <span className="text-xs font-600 shrink-0" style={{ color: 'var(--text-muted)' }}>{item.units_sold}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>No data yet</p>
          )}
        </motion.div>
      </div>

      {/* Recent orders */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }} className="card mt-6">
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-display font-700 text-base">Recent Orders</h2>
          <a href="/vendor/orders" className="text-xs font-600" style={{ color: 'var(--brand-light)' }}>View all →</a>
        </div>
        {oLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
          </div>
        ) : (orders ?? []).length > 0 ? (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {(orders ?? []).map(order => (
              <div key={order.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'var(--surface-3)' }}>
                  <ShoppingBag size={15} style={{ color: 'var(--text-muted)' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-600">#{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{order.delivery_address}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-600">{formatRand(order.total_amount)}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatRelative(order.created_at)}</p>
                </div>
                <span className={`badge border text-xs ${ORDER_STATUS_COLOR[order.status] ?? ''}`}>
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-12">
            <AlertCircle size={32} className="mb-3" style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No orders yet</p>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  )
}
