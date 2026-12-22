import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand'

type StatusBadgeProps = {
  children: ReactNode
  tone?: StatusTone
  dot?: boolean
  className?: string
}

const tones: Record<StatusTone, string> = {
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-600',
  danger: 'border-red-500/30 bg-red-500/10 text-red-600',
  info: 'border-sky-500/30 bg-sky-500/10 text-sky-600',
  neutral: 'border-line bg-surface-2 text-muted',
  brand: 'border-brand/30 bg-brand/10 text-brand',
}

const dotTones: Record<StatusTone, string> = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-sky-500',
  neutral: 'bg-muted',
  brand: 'bg-brand',
}

export function StatusBadge({ children, tone = 'neutral', dot = false, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
        tones[tone],
        className,
      )}
    >
      {dot ? <span className={cn('size-1.5 rounded-full', dotTones[tone])} /> : null}
      {children}
    </span>
  )
}