'use client'
import { motion } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatCard from '@/components/ui/StatCard'
import { useQuery } from '@/hooks/useApi'
import { AdminStats } from '@/types'
import { formatRand, formatRelative, ORDER_STATUS_COLOR } from '@/lib/utils'
import { Users, Store, Truck, ShoppingBag, TrendingUp, DollarSign, AlertCircle } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'

// /admin/orders/live returns rows with joined fields
interface LiveOrder {
  id: string
  status: string
  total_amount: number
  created_at: string
  customer: string
  restaurant: string
  delivery_address: string
}

const mockRevenue = [
  { month: 'Jan', revenue: 48000 }, { month: 'Feb', revenue: 62000 },
  { month: 'Mar', revenue: 57000 }, { month: 'Apr', revenue: 71000 },
  { month: 'May', revenue: 89000 }, { month: 'Jun', revenue: 94000 },
]

export default function AdminDashboard() {
  // Backend: { success, message, data: { users, vendors, drivers, ... } }
  const { data: stats, loading: sLoading } = useQuery<AdminStats>('/admin/stats')
  // Backend: { success, message, data: LiveOrder[] }
  const { data: liveOrders, loading: oLoading } = useQuery<LiveOrder[]>('/admin/orders/live')

  const statCards = [
    { title: 'Total Users',       value: stats?.users         ?? 0, icon: Users,       accent: 'var(--info)'    },
    { title: 'Vendors',           value: stats?.vendors       ?? 0, icon: Store,       accent: 'var(--success)' },
    { title: 'Drivers',           value: stats?.drivers       ?? 0, icon: Truck,       accent: 'var(--warning)' },
    { title: 'Active Orders',     value: stats?.active_orders ?? 0, icon: ShoppingBag, accent: 'var(--brand)'   },
    { title: "Today's Revenue",   value: formatRand(stats?.today_revenue     ?? 0), icon: TrendingUp, accent: 'var(--brand)'   },
    { title: 'Monthly Revenue',   value: formatRand(stats?.monthly_revenue   ?? 0), icon: DollarSign, accent: 'var(--success)' },
    { title: 'Platform Earnings', value: formatRand(stats?.platform_earnings ?? 0), icon: DollarSign, accent: 'var(--info)'    },
    { title: "Today's Orders",    value: stats?.today_orders  ?? 0, icon: ShoppingBag, accent: 'var(--warning)' },
  ]

  const pendingCount = (stats?.pending_vendors ?? 0) + (stats?.pending_drivers ?? 0)

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="Platform overview" requiredRoles={['admin', 'super_admin']}>

      {/* Pending approvals alert */}
      {pendingCount > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-xl mb-6"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
          <AlertCircle size={18} className="text-yellow-400 shrink-0" />
          <p className="text-sm flex-1">
            <span className="font-600 text-yellow-400">Pending approvals: </span>
            <span style={{ color: 'var(--text-secondary)' }}>
              {stats?.pending_vendors ?? 0} vendor{(stats?.pending_vendors ?? 0) !== 1 ? 's' : ''} and{' '}
              {stats?.pending_drivers ?? 0} driver{(stats?.pending_drivers ?? 0) !== 1 ? 's' : ''} awaiting review
            </span>
          </p>
          <div className="flex gap-3 shrink-0">
            <a href="/admin/vendors" className="text-xs font-600 text-yellow-400 hover:underline">Vendors →</a>
            <a href="/admin/drivers" className="text-xs font-600 text-yellow-400 hover:underline">Drivers →</a>
          </div>
        </motion.div>
      )}

      {/* Stats grid */}
      {sLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card p-5 h-32"><div className="skeleton h-full rounded-lg" /></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map((s, i) => <StatCard key={s.title} {...s} index={i} />)}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }} className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-700 text-base">Platform Revenue</h2>
            <Badge variant="muted">2024</Badge>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={mockRevenue}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#E63946" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#E63946" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                tickFormatter={v => `R${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                formatter={(v: unknown) => [formatRand(v as number), 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#E63946" strokeWidth={2}
                fill="url(#revGrad)" dot={false} activeDot={{ r: 4, fill: '#E63946' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Quick links */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }} className="card p-5">
          <h2 className="font-display font-700 text-base mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Pending Vendors', count: stats?.pending_vendors, href: '/admin/vendors', color: 'var(--warning)' },
              { label: 'Pending Drivers', count: stats?.pending_drivers, href: '/admin/drivers', color: 'var(--info)'    },
              { label: 'Refund Requests', count: null,                   href: '/admin/orders',  color: 'var(--danger)'  },
              { label: 'All Users',       count: stats?.users,           href: '/admin/users',   color: 'var(--success)' },
            ].map(({ label, count, href, color }) => (
              <a key={href} href={href}
                className="flex items-center justify-between p-3 rounded-lg transition-all hover:bg-white/5"
                style={{ border: '1px solid var(--border)' }}>
                <span className="text-sm font-500">{label}</span>
                {count != null && (
                  <span className="text-xs font-700 px-2 py-0.5 rounded-full"
                    style={{ background: `${color}18`, color }}>{count}</span>
                )}
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Live orders */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }} className="card mt-6">
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <h2 className="font-display font-700 text-base">Live Orders</h2>
            <div className="w-2 h-2 rounded-full pulse-brand" style={{ background: 'var(--brand)' }} />
          </div>
          <a href="/admin/orders" className="text-xs font-600" style={{ color: 'var(--brand-light)' }}>View all →</a>
        </div>
        {oLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
          </div>
        ) : (liveOrders ?? []).length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No active orders right now</p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {(liveOrders ?? []).slice(0, 8).map(order => (
              <div key={order.id}
                className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'var(--surface-3)' }}>
                  <ShoppingBag size={15} style={{ color: 'var(--text-muted)' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-600">#{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                    {order.restaurant} → {order.delivery_address}
                  </p>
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
        )}
      </motion.div>
    </DashboardLayout>
  )
}
