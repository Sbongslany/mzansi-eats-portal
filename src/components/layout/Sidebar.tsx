'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Store, UtensilsCrossed, ShoppingBag,
  BarChart3, Users, Truck, Settings, LogOut,
  ChefHat, Tag, Wallet, ShieldCheck, Menu, X,
} from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { cn } from '@/lib/utils'

const vendorNav = [
  { label: 'Dashboard',  href: '/vendor/dashboard',  icon: LayoutDashboard },
  { label: 'Restaurant', href: '/vendor/restaurant', icon: Store },
  { label: 'Menu',       href: '/vendor/menu',        icon: UtensilsCrossed },
  { label: 'Orders',     href: '/vendor/orders',      icon: ShoppingBag },
  { label: 'Analytics',  href: '/vendor/analytics',   icon: BarChart3 },
]

const adminNav = [
  { label: 'Dashboard',   href: '/admin/dashboard',  icon: LayoutDashboard },
  { label: 'Users',       href: '/admin/users',       icon: Users },
  { label: 'Vendors',     href: '/admin/vendors',     icon: Store },
  { label: 'Drivers',     href: '/admin/drivers',     icon: Truck },
  { label: 'Orders',      href: '/admin/orders',      icon: ShoppingBag },
  { label: 'Promo Codes', href: '/admin/promos',      icon: Tag },
  { label: 'Payouts',     href: '/admin/payouts',     icon: Wallet },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const { user, logout, hasRole } = useAuthStore()
  const isAdmin = hasRole(['admin', 'super_admin'])
  const nav = isAdmin ? adminNav : vendorNav

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 260 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="flex flex-col h-screen fixed left-0 top-0 z-40 overflow-hidden"
      style={{ background: 'var(--surface-1)', borderRight: '1px solid var(--border)' }}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 shrink-0">
        <div className="w-8 h-8 rounded-lg brand-gradient flex items-center justify-center shrink-0 glow-brand">
          <ChefHat size={16} color="white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <p className="font-display font-800 text-sm leading-none">Mzansi Eats</p>
              <p className="text-xs mt-0.5 capitalize" style={{ color: 'var(--brand-light)' }}>
                {isAdmin ? 'Admin Portal' : 'Vendor Portal'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={onToggle}
          className="ml-auto p-1.5 rounded-md transition-colors hover:bg-white/5"
          style={{ color: 'var(--text-muted)' }}>
          {collapsed ? <Menu size={16} /> : <X size={16} />}
        </button>
      </div>

      {/* Role badge */}
      {!collapsed && (
        <div className="mx-4 mb-4 px-3 py-2 rounded-lg" style={{ background: 'var(--surface-3)' }}>
          <div className="flex items-center gap-2">
            <ShieldCheck size={13} style={{ color: 'var(--brand-light)' }} />
            <span className="text-xs font-600 capitalize" style={{ color: 'var(--text-secondary)' }}>
              {user?.role?.replace(/_/g, ' ')} access
            </span>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {nav.map(({ label, href, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link key={href} href={href}
              className={cn('sidebar-item', active && 'active')}
              title={collapsed ? label : undefined}>
              <Icon size={17} className="shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="text-sm font-500">
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {active && !collapsed && (
                <motion.div layoutId="active-pill"
                  className="ml-auto w-1.5 h-1.5 rounded-full"
                  style={{ background: 'var(--brand-light)' }} />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 pt-3 space-y-1 border-t" style={{ borderColor: 'var(--border)' }}>
        <Link
          href={isAdmin ? '/admin/settings' : '/vendor/settings'}
          className="sidebar-item"
          title={collapsed ? 'Settings' : undefined}>
          <Settings size={17} className="shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>

        <button onClick={logout} className="sidebar-item w-full text-left"
          title={collapsed ? 'Logout' : undefined}
          style={{ color: 'var(--danger)' }}>
          <LogOut size={17} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        {!collapsed && user && (
          <div className="flex items-center gap-3 p-3 rounded-lg mt-2"
            style={{ background: 'var(--surface-3)' }}>
            <div className="w-8 h-8 rounded-full brand-gradient flex items-center justify-center text-xs font-700 text-white shrink-0">
              {user.first_name?.[0]}{user.last_name?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-600 truncate">{user.first_name} {user.last_name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  )
}
