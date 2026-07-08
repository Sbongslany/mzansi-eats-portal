'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { formatDate } from '@/lib/utils'
import { Truck, CheckCircle, Ban, ExternalLink, Search } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'

// /admin/drivers/pending → data: PendingDriver[]
interface PendingDriver {
  id: string; user_id: string; vehicle_type: string
  vehicle_make: string; vehicle_model: string; vehicle_plate: string
  id_document_url: string; license_document_url: string
  name: string; email: string; phone: string; created_at: string
}

// /admin/users?role=driver → Paginated data: DriverUser[]
interface DriverUser {
  id: string; first_name: string; last_name: string
  email: string; phone: string; is_active: boolean; created_at: string
}

const STATUS_COLOR: Record<string, string> = {
  pending:   'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  approved:  'bg-green-500/10  text-green-400  border-green-500/20',
  online:    'bg-cyan-500/10   text-cyan-400   border-cyan-500/20',
  offline:   'bg-gray-500/10   text-gray-400   border-gray-500/20',
  suspended: 'bg-red-500/10    text-red-400    border-red-500/20',
}

export default function AdminDrivers() {
  const [tab, setTab]       = useState<'pending' | 'all'>('pending')
  const [search, setSearch] = useState('')
  const [acting, setActing] = useState(false)

  // /admin/drivers/pending → { success, message, data: PendingDriver[] }
  const { data: pending, loading: pLoading, refetch: refetchPending }
    = useQuery<PendingDriver[]>('/admin/drivers/pending')

  // /admin/users?role=driver → Paginated { success, data: DriverUser[], meta }
  const { data: allDrivers, loading: aLoading, refetch: refetchAll }
    = useQuery<DriverUser[]>('/admin/users?role=driver&limit=100')

  async function approve(id: string) {
    setActing(true)
    try {
      await api.patch(`/admin/drivers/${id}/approve`)
      toast.success('Driver approved and notified!')
      refetchPending(); refetchAll()
    } catch { toast.error('Failed to approve') }
    finally { setActing(false) }
  }

  async function suspend(id: string) {
    setActing(true)
    try {
      await api.patch(`/admin/drivers/${id}/suspend`)
      toast.success('Driver suspended')
      refetchAll()
    } catch { toast.error('Failed to suspend') }
    finally { setActing(false) }
  }

  const filteredAll = (allDrivers ?? []).filter(d =>
    !search ||
    `${d.first_name} ${d.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
    d.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout title="Drivers" subtitle="Verify and manage delivery partners"
      requiredRoles={['admin', 'super_admin']}>

      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div className="flex gap-1 p-1 rounded-xl"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          {(['pending', 'all'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="relative px-5 py-2 rounded-lg text-sm font-500 capitalize transition-colors"
              style={{ color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              {tab === t && (
                <motion.div layoutId="dtab" className="absolute inset-0 rounded-lg"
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
          <div className="relative ml-auto">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }} />
            <input className="input pl-9 py-2 text-sm h-9 w-52" placeholder="Search drivers…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        )}
      </div>

      {/* Pending */}
      {tab === 'pending' && (
        pLoading
          ? <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          : !(pending ?? []).length
            ? <EmptyState icon={CheckCircle} title="All caught up!"
                description="No driver applications pending review." />
            : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {(pending ?? []).map((d, i) => (
                    <motion.div key={d.id}
                      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }} className="card card-hover p-5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full brand-gradient flex items-center justify-center text-sm font-700 text-white shrink-0">
                          {d.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-display font-700 text-sm">{d.name}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.email}</p>
                        </div>
                      </div>
                      <div className="space-y-1.5 text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>
                        <p>🚗 {d.vehicle_make} {d.vehicle_model} ({d.vehicle_type})</p>
                        <p>🔢 {d.vehicle_plate}</p>
                        <p>📞 {d.phone}</p>
                        <p>🕐 Applied {formatDate(d.created_at)}</p>
                      </div>
                      <div className="flex gap-2 mb-4">
                        {d.id_document_url && (
                          <a href={d.id_document_url} target="_blank" rel="noopener noreferrer"
                            className="btn-ghost flex-1 justify-center py-1.5 text-xs">
                            <ExternalLink size={11} /> ID Doc
                          </a>
                        )}
                        {d.license_document_url && (
                          <a href={d.license_document_url} target="_blank" rel="noopener noreferrer"
                            className="btn-ghost flex-1 justify-center py-1.5 text-xs">
                            <ExternalLink size={11} /> License
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => approve(d.id)}
                          className="btn-primary flex-1 justify-center py-2 text-xs" disabled={acting}>
                          {acting ? <Spinner size="sm" /> : <><CheckCircle size={13} /> Approve</>}
                        </button>
                        <button onClick={() => suspend(d.id)}
                          className="btn-ghost py-2 px-3 text-xs" disabled={acting}
                          style={{ color: 'var(--danger)' }}>
                          <Ban size={13} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )
      )}

      {/* All drivers */}
      {tab === 'all' && (
        aLoading
          ? <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          : !filteredAll.length
            ? <EmptyState icon={Truck} title="No drivers found" />
            : (
              <div className="card overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['Driver', 'Email', 'Phone', 'Status', 'Joined', 'Actions'].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-xs font-600 uppercase tracking-wider"
                          style={{ color: 'var(--text-muted)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                    {filteredAll.map((d, i) => (
                      <motion.tr key={d.id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full brand-gradient flex items-center justify-center text-xs font-700 text-white shrink-0">
                              {d.first_name?.[0]}{d.last_name?.[0]}
                            </div>
                            <p className="text-sm font-600">{d.first_name} {d.last_name}</p>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>{d.email}</td>
                        <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>{d.phone || '—'}</td>
                        <td className="px-5 py-4">
                          <span className={`badge border text-xs ${d.is_active ? STATUS_COLOR.approved : STATUS_COLOR.suspended}`}>
                            {d.is_active ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                          {formatDate(d.created_at)}
                        </td>
                        <td className="px-5 py-4">
                          <button onClick={() => suspend(d.id)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                            title="Suspend" style={{ color: 'var(--danger)' }}>
                            <Ban size={14} />
                          </button>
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
