import { cn } from '@/lib/utils'

export default function Spinner({ size = 'md', className }: { size?: 'sm'|'md'|'lg', className?: string }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }
  return (
    <div className={cn('animate-spin rounded-full border-2 border-white/10 border-t-[var(--brand)]', sizes[size], className)} />
  )
}
