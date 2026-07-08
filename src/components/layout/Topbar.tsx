'use client'
import { useState } from 'react'
import { Bell, Search } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { motion, AnimatePresence } from 'framer-motion'

interface TopbarProps { title: string; subtitle?: string }

export default function Topbar({ title, subtitle }: TopbarProps) {
  const { user } = useAuthStore()
  const [showSearch, setShowSearch] = useState(false)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <header className="flex items-center gap-4 px-6 h-16 shrink-0"
      style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-1)' }}>

      <div className="flex-1 min-w-0">
        <AnimatePresence mode="wait">
          {showSearch ? (
            <motion.div key="search"
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="relative max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }} />
              <input autoFocus placeholder="Search…"
                onBlur={() => setShowSearch(false)}
                className="input pl-9 py-2 text-sm h-9" />
            </motion.div>
          ) : (
            <motion.div key="title"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
              <h1 className="font-display text-lg font-700 leading-none">{title}</h1>
              {subtitle && (
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2">
        <button className="btn-ghost p-2 !px-2 !py-2" onClick={() => setShowSearch(s => !s)}>
          <Search size={16} />
        </button>

        <button className="btn-ghost p-2 !px-2 !py-2 relative">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full pulse-brand"
            style={{ background: 'var(--brand)' }} />
        </button>

        <div className="flex items-center gap-2.5 pl-3 ml-1"
          style={{ borderLeft: '1px solid var(--border)' }}>
          <div className="text-right hidden sm:block">
            <p className="text-xs font-600">{user?.first_name} {user?.last_name}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{greeting}</p>
          </div>
          <div className="w-8 h-8 rounded-full brand-gradient flex items-center justify-center text-xs font-700 text-white shrink-0">
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
        </div>
      </div>
    </header>
  )
}
