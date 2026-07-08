'use client'
import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { useAuthStore } from '@/store/auth'
import { Role } from '@/types'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'

interface Props {
  children: React.ReactNode
  title: string
  subtitle?: string
  requiredRoles?: Role[]
}

export default function DashboardLayout({ children, title, subtitle, requiredRoles }: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const [ready,     setReady]     = useState(false)
  const { isAuthenticated, user, hasRole } = useAuthStore()
  const router   = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.replace('/auth/login')
      return
    }

    // Role guard
    if (requiredRoles && !hasRole(requiredRoles)) {
      if (['admin', 'super_admin'].includes(user.role)) {
        router.replace('/admin/dashboard')
      } else if (user.role === 'vendor') {
        router.replace('/vendor/dashboard')
      } else {
        router.replace('/auth/login')
      }
      return
    }

    // Vendor: if they have no restaurant yet, send to onboarding
    // (skip check on the onboarding page itself to avoid loop)
    if (user.role === 'vendor' && !pathname.startsWith('/vendor/onboarding')) {
      api.get('/vendor/restaurant')
        .then(() => setReady(true))
        .catch((err) => {
          // 404 = no restaurant — go to onboarding
          if (err?.response?.status === 404) {
            router.replace('/vendor/onboarding')
          } else {
            // Any other error (e.g. network) still let them in
            setReady(true)
          }
        })
    } else {
      setReady(true)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, pathname])

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-screen"
        style={{ background: 'var(--surface-0)' }}>
        <div className="flex flex-col items-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Loading…</p>
        </div>
      </div>
    )
  }

  const sidebarWidth = collapsed ? 68 : 260

  return (
    <div className="min-h-screen noise" style={{ background: 'var(--surface-0)' }}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <motion.div
        animate={{ marginLeft: sidebarWidth }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="flex flex-col min-h-screen">
        <Topbar title={title} subtitle={subtitle} />
        <main className="flex-1 p-6 page-enter">
          {children}
        </main>
      </motion.div>
    </div>
  )
}
