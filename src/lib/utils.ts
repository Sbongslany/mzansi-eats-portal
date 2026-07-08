import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRand(amount: number): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('en-ZA', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(date))
}

export function formatRelative(date: string): string {
  const now = Date.now()
  const d = new Date(date).getTime()
  const diff = now - d
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return Math.floor(hours / 24) + 'd ago'
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export const ORDER_STATUS_COLOR: Record<string, string> = {
  pending:        'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  accepted:       'bg-blue-500/10 text-blue-400 border-blue-500/20',
  preparing:      'bg-purple-500/10 text-purple-400 border-purple-500/20',
  ready:          'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  driver_assigned:'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  en_route:       'bg-orange-500/10 text-orange-400 border-orange-500/20',
  delivered:      'bg-green-500/10 text-green-400 border-green-500/20',
  cancelled:      'bg-red-500/10 text-red-400 border-red-500/20',
  refunded:       'bg-gray-500/10 text-gray-400 border-gray-500/20',
}

export const RESTAURANT_STATUS_COLOR: Record<string, string> = {
  pending:   'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  approved:  'bg-green-500/10 text-green-400 border-green-500/20',
  suspended: 'bg-red-500/10 text-red-400 border-red-500/20',
  rejected:  'bg-gray-500/10 text-gray-400 border-gray-500/20',
}
