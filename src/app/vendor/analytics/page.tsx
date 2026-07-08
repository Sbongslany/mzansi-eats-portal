'use client'
import { motion } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import StatCard from '@/components/ui/StatCard'
import { useQuery } from '@/hooks/useApi'
import { Analytics } from '@/types'
import { formatRand } from '@/lib/utils'
import { TrendingUp, ShoppingBag, Star, DollarSign } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell,
} from 'recharts'
import Spinner from '@/components/ui/Spinner'

export default function VendorAnalytics() {
  // Backend: GET /vendor/restaurant/analytics → { success, message, data: Analytics }
  const { data, loading } = useQuery<Analytics>('/vendor/restaurant/analytics')

  if (loading) return (
    <DashboardLayout title="Analytics" requiredRoles={['vendor']}>
      <div className="flex justify-center py-20"><Spinner size="lg" /></div>
    </DashboardLayout>
  )

  const topItemsChart = (data?.top_items ?? []).map(i => ({
    name: i.name.length > 14 ? `${i.name.slice(0, 14)}…` : i.name,
    sold: i.units_sold,
  }))

  return (
    <DashboardLayout title="Analytics" subtitle="Track your restaurant performance"
      requiredRoles={['vendor']}>
      <div className="space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Today"       value={formatRand(data?.today_sales   ?? 0)} icon={TrendingUp} index={0} />
          <StatCard title="This Week"   value={formatRand(data?.weekly_sales  ?? 0)} icon={TrendingUp} accent="var(--info)"    index={1} />
          <StatCard title="This Month"  value={formatRand(data?.monthly_sales ?? 0)} icon={DollarSign} accent="var(--success)" index={2} />
          <StatCard title="Avg Order"   value={formatRand(data?.avg_order_value ?? 0)} icon={ShoppingBag} accent="var(--warning)" index={3} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Top items bar chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }} className="card p-5">
            <h2 className="font-display font-700 text-base mb-5">Top Selling Items</h2>
            {topItemsChart.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={topItemsChart} layout="vertical" margin={{ left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"
                    horizontal={false} />
                  <XAxis type="number"
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={90}
                    tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                    axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                    formatter={(v: unknown) => [v as number, 'Units sold']} />
                  <Bar dataKey="sold" radius={[0, 6, 6, 0]}>
                    {topItemsChart.map((_, i) => (
                      <Cell key={i}
                        fill={i === 0 ? '#E63946' : i === 1 ? '#FF6B6B' : 'rgba(230,57,70,0.35)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-center py-12" style={{ color: 'var(--text-muted)' }}>
                No sales data yet
              </p>
            )}
          </motion.div>

          {/* Rating summary */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }} className="card p-5">
            <h2 className="font-display font-700 text-base mb-5">Customer Ratings</h2>
            <div className="flex items-center justify-center py-6">
              <div className="text-center">
                <p className="font-display text-6xl font-800 text-gradient">
                  {(data?.avg_rating ?? 0).toFixed(1)}
                </p>
                <div className="flex items-center justify-center gap-1 mt-2">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} size={16}
                      fill={s <= Math.round(data?.avg_rating ?? 0) ? '#F59E0B' : 'none'}
                      stroke={s <= Math.round(data?.avg_rating ?? 0) ? '#F59E0B' : 'var(--text-muted)'} />
                  ))}
                </div>
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                  Based on {data?.total_reviews ?? 0} reviews
                </p>
              </div>
            </div>

            <div className="space-y-2 mt-2">
              {[5, 4, 3, 2, 1].map(star => {
                const avg = data?.avg_rating ?? 0
                const pct = avg > 0
                  ? Math.max(5, 100 - Math.abs(star - avg) * 25)
                  : 0
                return (
                  <div key={star} className="flex items-center gap-3">
                    <span className="text-xs w-6 text-right" style={{ color: 'var(--text-muted)' }}>
                      {star}★
                    </span>
                    <div className="flex-1 h-2 rounded-full overflow-hidden"
                      style={{ background: 'var(--surface-4)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{
                          background: star >= 4 ? 'var(--success)'
                            : star === 3 ? 'var(--warning)'
                            : 'var(--danger)',
                        }} />
                    </div>
                    <span className="text-xs w-8" style={{ color: 'var(--text-muted)' }}>
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  )
}
