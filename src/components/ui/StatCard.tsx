'use client'
import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  sub?: string
  icon: LucideIcon
  trend?: { value: number; label: string }
  accent?: string
  index?: number
}

export default function StatCard({ title, value, sub, icon: Icon, trend, accent = 'var(--brand)', index = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4, ease: 'easeOut' }}
      className="card card-hover p-5 relative overflow-hidden"
    >
      {/* accent glow */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-20"
           style={{ background: accent }} />

      <div className="flex items-start justify-between mb-4">
        <p className="text-xs font-600 uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>{title}</p>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center"
             style={{ background: `${accent}18`, border: `1px solid ${accent}30` }}>
          <Icon size={16} style={{ color: accent }} />
        </div>
      </div>

      <p className="font-display text-3xl font-800 mb-1">{value}</p>
      {sub && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</p>}

      {trend && (
        <div className={cn('flex items-center gap-1 mt-3 text-xs font-600',
          trend.value >= 0 ? 'text-green-400' : 'text-red-400')}>
          <span>{trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
          <span style={{ color: 'var(--text-muted)' }}>{trend.label}</span>
        </div>
      )}
    </motion.div>
  )
}
