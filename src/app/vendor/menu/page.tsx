'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { MenuItem } from '@/types'
import { formatRand } from '@/lib/utils'
import {
  Plus, Pencil, Trash2, UtensilsCrossed,
  FolderOpen, ToggleLeft, ToggleRight, Upload,
} from 'lucide-react'
import Modal from '@/components/ui/Modal'
import EmptyState from '@/components/ui/EmptyState'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import Image from 'next/image'

// shapes from backend
interface Category { id: string; name: string; description: string; image_url: string; is_active: boolean }
interface RestaurantWithMenu {
  id: string; name: string
  menu?: { id: string; name: string; description: string; image_url: string; items: MenuItem[] }[]
}

export default function VendorMenu() {
  const [activeCat, setActiveCat] = useState<string | null>(null)
  const [catModal, setCatModal]   = useState(false)
  const [itemModal, setItemModal] = useState(false)
  const [editCat,  setEditCat]    = useState<Partial<Category> | null>(null)
  const [editItem, setEditItem]   = useState<Partial<MenuItem> | null>(null)
  const [saving, setSaving]       = useState(false)

  // Step 1: get vendor's restaurant id
  const { data: restaurant } = useQuery<{ id: string }>('/vendor/restaurant')

  // Step 2: get categories via public route
  const catUrl = restaurant?.id
    ? `/menu/restaurants/${restaurant.id}/categories`
    : ''
  const { data: categories, loading: cLoading, refetch: refetchCats } =
    useQuery<Category[]>(catUrl, [restaurant?.id])

  // Step 3: get full menu (categories + items) from public restaurant detail
  // backend GET /restaurants/:id returns { restaurant, menu: [{ id, name, items: [...] }] }
  const menuUrl = restaurant?.id ? `/restaurants/${restaurant.id}` : ''
  const { data: restaurantDetail, refetch: refetchMenu } =
    useQuery<RestaurantWithMenu>(menuUrl, [restaurant?.id])

  // Get items for active category from the nested menu
  const activeItems: MenuItem[] = activeCat
    ? (restaurantDetail?.menu ?? []).find(c => c.id === activeCat)?.items ?? []
    : []

  // ─── Category actions ──────────────────────────────────────────────────────
  async function saveCategory() {
    if (!editCat?.name?.trim()) { toast.error('Category name is required'); return }
    setSaving(true)
    try {
      if (editCat.id) {
        await api.put(`/vendor/categories/${editCat.id}`, editCat)
        toast.success('Category updated')
      } else {
        await api.post('/vendor/categories', editCat)
        toast.success('Category created')
      }
      refetchCats(); refetchMenu(); setCatModal(false); setEditCat(null)
    } catch { toast.error('Failed to save category') }
    finally { setSaving(false) }
  }

  async function deleteCategory(id: string) {
    if (!confirm('Delete this category and all its items?')) return
    try {
      await api.delete(`/vendor/categories/${id}`)
      toast.success('Category deleted')
      if (activeCat === id) setActiveCat(null)
      refetchCats(); refetchMenu()
    } catch { toast.error('Failed to delete category') }
  }

  // ─── Menu item actions ─────────────────────────────────────────────────────
  async function saveItem() {
    if (!editItem?.name?.trim()) { toast.error('Name is required'); return }
    if (!editItem?.price || editItem.price <= 0) { toast.error('Valid price is required'); return }
    if (!activeCat) { toast.error('Select a category first'); return }
    setSaving(true)
    try {
      const payload = { ...editItem, category_id: activeCat }
      if (editItem.id) {
        await api.put(`/vendor/menu-items/${editItem.id}`, payload)
        toast.success('Item updated')
      } else {
        await api.post('/vendor/menu-items', payload)
        toast.success('Item created')
      }
      refetchMenu(); setItemModal(false); setEditItem(null)
    } catch { toast.error('Failed to save item') }
    finally { setSaving(false) }
  }

  async function toggleItem(id: string) {
    try {
      await api.patch(`/vendor/menu-items/${id}/toggle`)
      toast.success('Availability updated')
      refetchMenu()
    } catch { toast.error('Failed to toggle') }
  }

  async function deleteItem(id: string) {
    if (!confirm('Delete this menu item?')) return
    try {
      await api.delete(`/vendor/menu-items/${id}`)
      toast.success('Item deleted')
      refetchMenu()
    } catch { toast.error('Failed to delete') }
  }

  async function uploadItemImage(id: string, file: File) {
    const fd = new FormData(); fd.append('image', file)
    try {
      await api.post(`/vendor/menu-items/${id}/image`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success('Image uploaded'); refetchMenu()
    } catch { toast.error('Upload failed') }
  }

  return (
    <DashboardLayout title="Menu" subtitle="Manage categories and items" requiredRoles={['vendor']}>
      <div className="flex gap-6" style={{ height: 'calc(100vh - 140px)' }}>

        {/* ── Category sidebar ─────────────────────────────────────────────── */}
        <div className="w-64 shrink-0 flex flex-col gap-3">
          <button onClick={() => { setEditCat({}); setCatModal(true) }}
            className="btn-primary w-full justify-center text-sm">
            <Plus size={14} /> Add Category
          </button>

          <div className="card flex-1 overflow-y-auto p-2 space-y-1">
            {cLoading ? (
              <div className="flex justify-center py-8"><Spinner /></div>
            ) : !(categories ?? []).length ? (
              <p className="text-xs text-center py-8" style={{ color: 'var(--text-muted)' }}>
                No categories yet
              </p>
            ) : (categories ?? []).map(cat => (
              <div key={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`group flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-all sidebar-item${activeCat === cat.id ? ' active' : ''}`}>
                <FolderOpen size={15} className="shrink-0" />
                <span className="flex-1 text-sm truncate">{cat.name}</span>
                <div className="hidden group-hover:flex items-center gap-1">
                  <button
                    onClick={e => { e.stopPropagation(); setEditCat(cat); setCatModal(true) }}
                    className="p-1 rounded hover:bg-white/10 transition-colors">
                    <Pencil size={11} />
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); deleteCategory(cat.id) }}
                    className="p-1 rounded hover:bg-red-500/20 transition-colors"
                    style={{ color: 'var(--danger)' }}>
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Items panel ──────────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-700">
              {activeCat
                ? (categories ?? []).find(c => c.id === activeCat)?.name ?? 'Items'
                : 'Select a category'}
            </h2>
            {activeCat && (
              <button onClick={() => { setEditItem({}); setItemModal(true) }}
                className="btn-primary text-sm">
                <Plus size={14} /> Add Item
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {!activeCat ? (
              <EmptyState icon={UtensilsCrossed} title="No category selected"
                description="Pick a category on the left to view its items." />
            ) : !activeItems.length ? (
              <EmptyState icon={UtensilsCrossed} title="No items yet"
                description="Add your first menu item to this category."
                action={
                  <button onClick={() => { setEditItem({}); setItemModal(true) }}
                    className="btn-primary">
                    <Plus size={14} /> Add Item
                  </button>
                } />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-4">
                <AnimatePresence mode="popLayout">
                  {activeItems.map((item, i) => (
                    <motion.div key={item.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="card overflow-hidden"
                      style={{ opacity: item.is_available ? 1 : 0.55 }}>

                      {/* Image */}
                      <div className="relative h-32" style={{ background: 'var(--surface-3)' }}>
                        {item.image_url ? (
                          <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <UtensilsCrossed size={28} style={{ color: 'var(--text-muted)' }} />
                          </div>
                        )}
                        <label className="absolute bottom-2 right-2 p-1.5 rounded-lg cursor-pointer"
                          style={{ background: 'rgba(0,0,0,0.7)' }}>
                          <Upload size={12} color="white" />
                          <input type="file" accept="image/*" className="hidden"
                            onChange={e => e.target.files?.[0] && uploadItemImage(item.id, e.target.files[0])} />
                        </label>
                        {!item.is_available && (
                          <div className="absolute inset-0 flex items-center justify-center"
                            style={{ background: 'rgba(0,0,0,0.5)' }}>
                            <span className="badge text-xs"
                              style={{ background: 'var(--danger)', color: 'white' }}>
                              Unavailable
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-4">
                        <div className="flex items-start justify-between mb-1">
                          <p className="font-600 text-sm">{item.name}</p>
                          <p className="font-display font-700 text-sm shrink-0 ml-2"
                            style={{ color: 'var(--brand-light)' }}>
                            {formatRand(item.price)}
                          </p>
                        </div>
                        {item.description && (
                          <p className="text-xs line-clamp-2 mb-3"
                            style={{ color: 'var(--text-muted)' }}>
                            {item.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleItem(item.id)}
                            className="btn-ghost flex-1 justify-center py-1.5 text-xs">
                            {item.is_available
                              ? <><ToggleRight size={13} /> Available</>
                              : <><ToggleLeft size={13} /> Unavailable</>}
                          </button>
                          <button onClick={() => { setEditItem(item); setItemModal(true) }}
                            className="btn-ghost p-2 !px-2">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => deleteItem(item.id)}
                            className="btn-ghost p-2 !px-2" style={{ color: 'var(--danger)' }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Category modal ────────────────────────────────────────────────── */}
      <Modal open={catModal} onClose={() => { setCatModal(false); setEditCat(null) }}
        title={editCat?.id ? 'Edit Category' : 'New Category'}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Name *</label>
            <input className="input" placeholder="e.g. Burgers, Drinks, Specials"
              value={editCat?.name ?? ''}
              onChange={e => setEditCat(c => ({ ...c, name: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Description</label>
            <input className="input" placeholder="Optional"
              value={editCat?.description ?? ''}
              onChange={e => setEditCat(c => ({ ...c, description: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button className="btn-primary flex-1 justify-center"
              onClick={saveCategory} disabled={saving}>
              {saving ? <Spinner size="sm" /> : 'Save Category'}
            </button>
            <button className="btn-ghost" onClick={() => { setCatModal(false); setEditCat(null) }}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Menu item modal ───────────────────────────────────────────────── */}
      <Modal open={itemModal} onClose={() => { setItemModal(false); setEditItem(null) }}
        title={editItem?.id ? 'Edit Item' : 'New Menu Item'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          {([
            { label: 'Name *',           field: 'name',          type: 'text',   placeholder: 'e.g. Cheese Burger' },
            { label: 'Price (R) *',      field: 'price',         type: 'number', placeholder: '0.00' },
            { label: 'Calories',         field: 'calories',      type: 'number', placeholder: '0' },
            { label: 'Prep Time (mins)', field: 'prep_time_mins',type: 'number', placeholder: '15' },
          ] as const).map(({ label, field, type, placeholder }) => (
            <div key={field}>
              <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                style={{ color: 'var(--text-muted)' }}>{label}</label>
              <input type={type} className="input" placeholder={placeholder}
                value={(editItem as Record<string, unknown>)?.[field] as string ?? ''}
                onChange={e => setEditItem(i => ({
                  ...i,
                  [field]: type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value,
                }))} />
            </div>
          ))}
          <div className="col-span-2">
            <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
              style={{ color: 'var(--text-muted)' }}>Description</label>
            <textarea className="input resize-none" rows={3}
              placeholder="Describe this item…"
              value={editItem?.description ?? ''}
              onChange={e => setEditItem(i => ({ ...i, description: e.target.value }))} />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button className="btn-primary flex-1 justify-center" onClick={saveItem} disabled={saving}>
            {saving ? <Spinner size="sm" /> : 'Save Item'}
          </button>
          <button className="btn-ghost" onClick={() => { setItemModal(false); setEditItem(null) }}>
            Cancel
          </button>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
