'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import DashboardLayout from '@/components/layout/DashboardLayout'
import { useQuery } from '@/hooks/useApi'
import { Restaurant } from '@/types'
import { RESTAURANT_STATUS_COLOR } from '@/lib/utils'
import { Store, Upload, Save, MapPin, Phone, Mail, Clock, Truck } from 'lucide-react'
import Spinner from '@/components/ui/Spinner'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import Image from 'next/image'

type RestaurantForm = Partial<Restaurant>

export default function VendorRestaurant() {
  // Backend: GET /vendor/restaurant → { success, message, data: Restaurant }
  const { data: restaurant, loading, refetch } = useQuery<Restaurant>('/vendor/restaurant')
  const [form, setForm]               = useState<RestaurantForm>({})
  const [saving, setSaving]           = useState(false)
  const [uploadingLogo, setUploadingLogo]     = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)

  useEffect(() => { if (restaurant) setForm(restaurant) }, [restaurant])

  function setField(field: keyof Restaurant, value: string | number) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSave() {
    setSaving(true)
    try {
      await api.put('/vendor/restaurant', form)
      toast.success('Restaurant updated!')
      refetch()
    } catch { toast.error('Failed to save changes') }
    finally { setSaving(false) }
  }

  async function uploadImage(type: 'logo' | 'banner', file: File) {
    const setter = type === 'logo' ? setUploadingLogo : setUploadingBanner
    setter(true)
    try {
      const fd = new FormData()
      fd.append(type, file)
      await api.post(`/vendor/restaurant/${type}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success(`${type === 'logo' ? 'Logo' : 'Banner'} uploaded!`)
      refetch()
    } catch { toast.error('Upload failed') }
    finally { setter(false) }
  }

  if (loading) return (
    <DashboardLayout title="Restaurant" requiredRoles={['vendor']}>
      <div className="flex justify-center py-20"><Spinner size="lg" /></div>
    </DashboardLayout>
  )

  // No restaurant yet – prompt to create
  if (!restaurant && !loading) return (
    <DashboardLayout title="Restaurant" subtitle="Set up your restaurant profile" requiredRoles={['vendor']}>
      <div className="max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="card p-8 text-center">
          <Store size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <h2 className="font-display font-700 text-xl mb-2">No restaurant yet</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            Fill in the details below to register your restaurant on Mzansi Eats.
          </p>
        </motion.div>
      </div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout title="Restaurant" subtitle="Manage your restaurant profile" requiredRoles={['vendor']}>
      <div className="max-w-3xl space-y-6">

        {/* Status banner */}
        {restaurant?.status && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex items-center gap-3 p-4 rounded-xl"
            style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
            <Store size={18} style={{ color: 'var(--text-muted)' }} />
            <div className="flex-1">
              <p className="text-sm font-600">{restaurant.name}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {restaurant.status === 'pending'   && "Under review – we'll notify you once approved"}
                {restaurant.status === 'approved'  && 'Live on Mzansi Eats ✓'}
                {restaurant.status === 'suspended' && 'Account suspended – contact support'}
                {restaurant.status === 'rejected'  && 'Application rejected – contact support'}
              </p>
            </div>
            <span className={`badge border ${RESTAURANT_STATUS_COLOR[restaurant.status] ?? ''}`}>
              {restaurant.status}
            </span>
          </motion.div>
        )}

        {/* Images */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="card p-5">
          <h2 className="font-display font-700 text-base mb-4">Images</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(['logo', 'banner'] as const).map(type => {
              const url  = type === 'logo' ? restaurant?.logo_url : restaurant?.banner_url
              const busy = type === 'logo' ? uploadingLogo : uploadingBanner
              return (
                <div key={type}>
                  <p className="text-xs font-600 uppercase tracking-wider mb-2"
                    style={{ color: 'var(--text-muted)' }}>
                    {type === 'logo' ? 'Logo (square)' : 'Banner (wide)'}
                  </p>
                  <label
                    className="relative flex flex-col items-center justify-center h-32 rounded-xl cursor-pointer transition-all"
                    style={{ background: 'var(--surface-3)', border: '2px dashed var(--border)' }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--brand)')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                    {url ? (
                      <Image src={url} alt={type} fill
                        className={`rounded-xl ${type === 'banner' ? 'object-cover opacity-80' : 'object-contain p-2'}`} />
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload size={20} style={{ color: 'var(--text-muted)' }} />
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          Upload {type}
                        </p>
                      </div>
                    )}
                    {busy && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-xl"
                        style={{ background: 'rgba(0,0,0,0.6)' }}>
                        <Spinner />
                      </div>
                    )}
                    <input type="file" accept="image/*" className="hidden"
                      onChange={e => e.target.files?.[0] && uploadImage(type, e.target.files[0])} />
                  </label>
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* Basic info */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }} className="card p-5">
          <h2 className="font-display font-700 text-base mb-4">Basic Info</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {([
              { label: 'Restaurant Name', field: 'name'         as const, icon: Store,  type: 'text'  },
              { label: 'Phone Number',    field: 'phone'        as const, icon: Phone,  type: 'tel'   },
              { label: 'Email',           field: 'email'        as const, icon: Mail,   type: 'email' },
              { label: 'Address',         field: 'address_line1'as const, icon: MapPin, type: 'text'  },
              { label: 'City',            field: 'city'         as const, icon: MapPin, type: 'text'  },
              { label: 'Province',        field: 'province'     as const, icon: MapPin, type: 'text'  },
            ]).map(({ label, field, icon: Icon, type }) => (
              <div key={field}>
                <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                  style={{ color: 'var(--text-muted)' }}>{label}</label>
                <div className="relative">
                  <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }} />
                  <input type={type} value={(form[field] as string) ?? ''}
                    onChange={e => setField(field, e.target.value)}
                    className="input pl-9" />
                </div>
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                style={{ color: 'var(--text-muted)' }}>Description</label>
              <textarea value={form.description ?? ''} rows={3}
                onChange={e => setField('description', e.target.value)}
                className="input resize-none"
                placeholder="Tell customers about your restaurant…" />
            </div>
          </div>
        </motion.div>

        {/* Delivery settings */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }} className="card p-5">
          <h2 className="font-display font-700 text-base mb-4">Delivery Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {([
              { label: 'Delivery Radius (km)', field: 'delivery_radius_km' as const, icon: Truck },
              { label: 'Min Order (R)',         field: 'min_order_amount'   as const, icon: Store },
              { label: 'Avg Prep Time (mins)',  field: 'avg_prep_time_mins' as const, icon: Clock },
            ]).map(({ label, field, icon: Icon }) => (
              <div key={field}>
                <label className="text-xs font-600 uppercase tracking-wider mb-2 block"
                  style={{ color: 'var(--text-muted)' }}>{label}</label>
                <div className="relative">
                  <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }} />
                  <input type="number" min={0}
                    value={(form[field] as number) ?? 0}
                    onChange={e => setField(field, parseFloat(e.target.value) || 0)}
                    className="input pl-9" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="flex justify-end">
          <button onClick={handleSave} className="btn-primary" disabled={saving}>
            {saving ? <Spinner size="sm" /> : <><Save size={15} /> Save Changes</>}
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}
