'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { formatDate, RESTAURANT_STATUS_COLOR } from '@/lib/utils'
import { Store, CheckCircle, XCircle, Ban, Star, Search } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'

// /admin/vendors/pending → data: PendingVendor[]
interface PendingVendor {
  id: string; name: string; city: string; province: string
  phone: string; email: string; owner: string; owner_email: string; created_at: string
}

// /admin/restaurants → Paginated data: AllRestaurant[]
interface AllRestaurant {
  id: string; name: string; city: string; status: string
  is_open: boolean; rating: number; total_reviews: number
  owner: string; is_featured: boolean; created_at: string
}

export default function AdminVendors() {
  const [tab, setTab]           = useState<'pending' | 'all'>('pending')
  const [search, setSearch]     = useState('')
  const [statusFilter, setStatus] = useState('')
  const [acting, setActing]     = useState(false)

  // /admin/vendors/pending → { success, message, data: PendingVendor[] }
  const { data: pending, loading: pLoading, refetch: refetchPending }
    = useQuery<PendingVendor[]>('/admin/vendors/pending')

  // /admin/restaurants → Paginated { success, data: AllRestaurant[], meta }
  const { data: all, loading: aLoading, refetch: refetchAll }
    = useQuery<AllRestaurant[]>(
        `/admin/restaurants?limit=100${statusFilter ? `&status=${statusFilter}` : ''}`,
        [statusFilter]
      )

  async function approve(id: string) {
    setActing(true)
    try {
      await api.patch(`/admin/restaurants/${id}/approve`)
      toast.success('Vendor approved and notified!')
      refetchPending(); refetchAll()
    } catch { toast.error('Failed to approve') }
    finally { setActing(false) }
  }

  async function reject(id: string) {
    setActing(true)
    try {
      await api.patch(`/admin/restaurants/${id}/reject`)
      toast.success('Vendor rejected')
      refetchPending(); refetchAll()
    } catch { toast.error('Failed to reject') }
    finally { setActing(false) }
  }

  async function suspend(id: string) {
    setActing(true)
    try {
      await api.patch(`/admin/restaurants/${id}/suspend`)
      toast.success('Vendor suspended')
      refetchAll()
    } catch { toast.error('Failed to suspend') }
    finally { setActing(false) }
  }

  async function setFeatured(id: string, featured: boolean) {
    try {
      await api.patch(`/admin/restaurants/${id}/featured`, { is_featured: featured })
      toast.success(featured ? 'Marked as featured' : 'Removed from featured')
      refetchAll()
    } catch { toast.error('Failed to update') }
  }

  const filteredAll = (all ?? []).filter(r =>
    !search ||
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.city.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout title="Vendors" subtitle="Manage restaurant partners"
      requiredRoles={['admin', 'super_admin']}>

      {/* Tabs */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div className="flex gap-1 p-1 rounded-xl"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          {(['pending', 'all'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="relative px-5 py-2 rounded-lg text-sm font-500 capitalize transition-colors"
              style={{ color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              {tab === t && (
                <motion.div layoutId="vtab" className="absolute inset-0 rounded-lg"
                  style={{ background: 'var(--surface-4)' }} />
              )}
              <span className="relative flex items-center gap-2">
                {t}
                {t === 'pending' && (pending?.length ?? 0) > 0 && (
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-700"
                    style={{ background: 'var(--brand)', color: 'white' }}>
                    {pending?.length}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>

        {tab === 'all' && (
          <div className="flex gap-3 ml-auto">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }} />
              <input className="input pl-9 py-2 text-sm h-9 w-52" placeholder="Search vendors…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="input py-2 text-sm h-9 w-36" value={statusFilter}
              onChange={e => setStatus(e.target.value)}>
              <option value="">All status</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        )}
      </div>

      {/* Pending */}
      {tab === 'pending' && (
        pLoading
          ? <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          : !(pending ?? []).length
            ? <EmptyState icon={CheckCircle} title="All caught up!"
                description="No vendors pending approval." />
            : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {(pending ?? []).map((v, i) => (
                    <motion.div key={v.id}
                      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }} className="card card-hover p-5">
                      <div className="flex items-start gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{ background: 'var(--surface-3)' }}>
                          <Store size={18} style={{ color: 'var(--text-muted)' }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-display font-700 text-sm truncate">{v.name}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {v.city}, {v.province}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-1.5 mb-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <p>👤 {v.owner}</p>
                        <p>📧 {v.owner_email}</p>
                        <p>📞 {v.phone}</p>
                        <p>🕐 Applied {formatDate(v.created_at)}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => approve(v.id)}
                          className="btn-primary flex-1 justify-center py-2 text-xs" disabled={acting}>
                          {acting ? <Spinner size="sm" /> : <><CheckCircle size={13} /> Approve</>}
                        </button>
                        <button onClick={() => reject(v.id)}
                          className="btn-ghost py-2 text-xs px-3" disabled={acting}
                          style={{ color: 'var(--danger)' }}>
                          <XCircle size={13} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )
      )}

      {/* All */}
      {tab === 'all' && (
        aLoading
          ? <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          : !filteredAll.length
            ? <EmptyState icon={Store} title="No vendors found" />
            : (
              <div className="card overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Restaurant', 'Owner', 'City', 'Status', 'Rating', 'Actions'].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-xs font-600 uppercase tracking-wider"
                          style={{ color: 'var(--text-muted)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                    {filteredAll.map((r, i) => (
                      <motion.tr key={r.id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ background: 'var(--surface-3)' }}>
                              <Store size={14} style={{ color: 'var(--text-muted)' }} />
                            </div>
                            <div>
                              <p className="text-sm font-600">{r.name}</p>
                              {r.is_featured && (
                                <span className="text-xs" style={{ color: 'var(--brand-light)' }}>★ Featured</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>{r.owner}</td>
                        <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>{r.city}</td>
                        <td className="px-5 py-4">
                          <span className={`badge border text-xs ${RESTAURANT_STATUS_COLOR[r.status] ?? ''}`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm font-600">{(r.rating ?? 0).toFixed(1)} ★</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button onClick={() => setFeatured(r.id, !r.is_featured)}
                              className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                              title={r.is_featured ? 'Remove featured' : 'Mark featured'}
                              style={{ color: r.is_featured ? '#F59E0B' : 'var(--text-muted)' }}>
                              <Star size={14} fill={r.is_featured ? '#F59E0B' : 'none'} />
                            </button>
                            {r.status === 'approved' && (
                              <button onClick={() => suspend(r.id)}
                                className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10"
                                title="Suspend" style={{ color: 'var(--danger)' }}>
                                <Ban size={14} />
                              </button>
                            )}
                            {r.status === 'pending' && (
                              <button onClick={() => approve(r.id)}
                                className="p-1.5 rounded-lg transition-colors hover:bg-green-500/10"
                                title="Approve" style={{ color: 'var(--success)' }}>
                                <CheckCircle size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
      )}
    </DashboardLayout>
  )
}
