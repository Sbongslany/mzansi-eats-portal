'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { User } from '@/types'
import { formatDate } from '@/lib/utils'
import { Users, Search, Ban, CheckCircle, Trash2, Filter, ChevronLeft, ChevronRight } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'

const ROLE_COLOR: Record<string, string> = {
  customer:    'bg-blue-500/10 text-blue-400 border-blue-500/20',
  vendor:      'bg-purple-500/10 text-purple-400 border-purple-500/20',
  driver:      'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  admin:       'bg-red-500/10 text-red-400 border-red-500/20',
  super_admin: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
}

export default function AdminUsers() {
  const [search, setSearch] = useState('')
  const [role, setRole]     = useState('')
  const [page, setPage]     = useState(1)

  // Backend: Paginated → { success, data: User[], meta: { page, per_page, total, total_pages } }
  const { data: users, meta, loading, refetch } = useQuery<User[]>(
    `/admin/users?page=${page}&limit=20${role ? `&role=${role}` : ''}${search ? `&q=${encodeURIComponent(search)}` : ''}`,
    [page, role, search]
  )

  const list       = users ?? []
  const totalPages = meta?.total_pages ?? 1

  async function toggleActive(id: string, isActive: boolean) {
    try {
      await api.patch(`/admin/users/${id}/${isActive ? 'suspend' : 'activate'}`)
      toast.success(isActive ? 'User suspended' : 'User activated')
      refetch()
    } catch { toast.error('Failed to update user') }
  }

  async function deleteUser(id: string) {
    if (!confirm('Delete this user? This cannot be undone.')) return
    try {
      await api.delete(`/admin/users/${id}`)
      toast.success('User deleted')
      refetch()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <DashboardLayout title="Users" subtitle="Manage platform users" requiredRoles={['admin', 'super_admin']}>

      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input className="input pl-9 py-2 text-sm h-9" placeholder="Search name, email or phone…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <div className="relative">
          <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <select className="input pl-9 py-2 text-sm h-9 w-40" value={role}
            onChange={e => { setRole(e.target.value); setPage(1) }}>
            <option value="">All roles</option>
            <option value="customer">Customers</option>
            <option value="vendor">Vendors</option>
            <option value="driver">Drivers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
        {meta && (
          <p className="text-sm ml-auto" style={{ color: 'var(--text-muted)' }}>
            {meta.total.toLocaleString()} total
          </p>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : !list.length ? (
        <EmptyState icon={Users} title="No users found" description="Try adjusting your filters." />
      ) : (
        <>
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['User', 'Role', 'Phone', 'Verified', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-600 uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                <AnimatePresence>
                  {list.map((user, i) => (
                    <motion.tr key={user.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full brand-gradient flex items-center justify-center text-xs font-700 text-white shrink-0">
                            {user.first_name?.[0]}{user.last_name?.[0]}
                          </div>
                          <div>
                            <p className="text-sm font-600">{user.first_name} {user.last_name}</p>
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge border text-xs ${ROLE_COLOR[user.role] ?? 'bg-white/5 text-gray-400 border-white/10'}`}>
                          {user.role?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm" style={{ color: 'var(--text-secondary)' }}>{user.phone || '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-600 ${user.is_email_verified ? 'text-green-400' : 'text-yellow-400'}`}>
                          {user.is_email_verified ? '✓ Verified' : '⚠ Unverified'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`badge border text-xs ${user.is_active ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                          {user.is_active ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(user.created_at)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => toggleActive(user.id, user.is_active)}
                            className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
                            style={{ color: user.is_active ? 'var(--danger)' : 'var(--success)' }}
                            title={user.is_active ? 'Suspend' : 'Activate'}>
                            {user.is_active ? <Ban size={14} /> : <CheckCircle size={14} />}
                          </button>
                          <button onClick={() => deleteUser(user.id)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                            style={{ color: 'var(--danger)' }} title="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="btn-ghost py-1.5 px-3 text-xs disabled:opacity-40">
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const n = Math.max(1, Math.min(page - 2, totalPages - 4)) + i
                  return n <= totalPages ? (
                    <button key={n} onClick={() => setPage(n)}
                      className="w-8 h-8 rounded-lg text-xs font-600 transition-colors"
                      style={{
                        background: n === page ? 'var(--brand)' : 'var(--surface-3)',
                        color:      n === page ? 'white' : 'var(--text-secondary)',
                      }}>
                      {n}
                    </button>
                  ) : null
                })}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="btn-ghost py-1.5 px-3 text-xs disabled:opacity-40">
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  )
}
