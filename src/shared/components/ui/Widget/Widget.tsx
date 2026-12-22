import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Skeleton } from '@/shared/components/ui/Skeleton/Skeleton'
import { cn } from '@/shared/lib/cn'

type WidgetTone = 'brand' | 'success' | 'warning' | 'danger' | 'neutral'

type WidgetProps = {
  label: string
  value: ReactNode
  hint?: string
  delta?: number
  deltaLabel?: string
  icon?: ReactNode
  tone?: WidgetTone
  trend?: number[]
  action?: ReactNode
  loading?: boolean
  className?: string
}

const chipTones: Record<WidgetTone, string> = {
  brand: 'bg-brand/10 text-brand',
  success: 'bg-emerald-500/10 text-emerald-600',
  warning: 'bg-amber-500/10 text-amber-600',
  danger: 'bg-red-500/10 text-red-600',
  neutral: 'bg-surface-2 text-muted',
}

const lineTones: Record<WidgetTone, string> = {
  brand: 'text-brand',
  success: 'text-emerald-500',
  warning: 'text-amber-500',
  danger: 'text-red-500',
  neutral: 'text-muted',
}

function sparklinePoints(values: number[], width = 100, height = 26) {
  if (values.length < 2) return ''

  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1

  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width
      const y = height - ((value - min) / span) * height
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ')
}

export function Widget({
  label,
  value,
  hint,
  delta,
  deltaLabel,
  icon,
  tone = 'brand',
  trend,
  action,
  loading = false,
  className,
}: WidgetProps) {
  const hasDelta = typeof delta === 'number'
  const up = hasDelta && delta >= 0
  const points = trend && trend.length > 1 ? sparklinePoints(trend) : ''

  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-2xl border border-line bg-surface p-4',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-muted">{label}</p>

          {loading ? (
            <Skeleton className="mt-2 h-7 w-24" />
          ) : (
            <p className="mt-1 text-2xl font-semibold tracking-tight text-ink">{value}</p>
          )}

          {hint && !loading ? (
            <p className="mt-0.5 text-[11.5px] text-muted">{hint}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {action}
          {icon ? (
            <span
              className={cn(
                'grid size-9 place-items-center rounded-xl',
                chipTones[tone],
              )}
            >
              {icon}
            </span>
          ) : null}
        </div>
      </div>

      {hasDelta && !loading ? (
        <div className="mt-3 flex items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold',
              up
                ? 'bg-emerald-500/10 text-emerald-600'
                : 'bg-red-500/10 text-red-600',
            )}
          >
            {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(delta)}%
          </span>

          {deltaLabel ? (
            <span className="truncate text-[11.5px] text-muted">{deltaLabel}</span>
          ) : null}
        </div>
      ) : null}

      {points ? (
        <svg
          viewBox="0 0 100 26"
          preserveAspectRatio="none"
          className={cn('mt-3 h-8 w-full', lineTones[tone])}
          aria-hidden="true"
        >
          <polygon
            points={`0,26 ${points} 100,26`}
            fill="currentColor"
            opacity="0.10"
          />
          <polyline
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ) : null}
    </section>
  )
}