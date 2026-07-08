import DashboardLayout from '@/components/layout/DashboardLayout'
export default function AdminSettings() {
  return (
    <DashboardLayout title="Settings" subtitle="Platform preferences" requiredRoles={['admin','super_admin']}>
      <div className="card p-8 text-center max-w-md">
        <p className="font-display font-700 text-lg mb-2">Settings</p>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Coming soon.</p>
      </div>
    </DashboardLayout>
  )
}
