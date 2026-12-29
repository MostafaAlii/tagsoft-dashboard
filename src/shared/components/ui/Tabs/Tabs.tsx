import { useId, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/shared/lib/cn'

export type TabItem = {
  value: string
  label: ReactNode
  badge?: number
}

type TabsProps = {
  items: TabItem[]
  value: string
  onChange: (value: string) => void
  variant?: 'line' | 'pills' | 'enclosed'
  className?: string
}

const spring = { type: 'spring', stiffness: 400, damping: 34 } as const

export function Tabs({ items, value, onChange, variant = 'line', className }: TabsProps) {
  const uid = useId()
  const indicatorId = `tab-indicator-${uid}`

  const label = (item: TabItem) => (
    <span className="flex items-center gap-1.5">
      {item.label}
      {item.badge ? (
        <span className="rounded-full bg-brand/10 px-1.5 text-[10px] font-semibold text-brand">
          {item.badge}
        </span>
      ) : null}
    </span>
  )

  if (variant === 'pills') {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-1 rounded-xl border border-line bg-surface-2/60 p-1',
          className,
        )}
      >
        {items.map((item) => {
          const active = item.value === value
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              className={cn(
                'relative cursor-pointer rounded-lg px-3 py-1.5 text-sm transition',
                active ? 'text-ink' : 'text-muted hover:text-ink',
              )}
            >
              {active ? (
                <motion.span
                  layoutId={indicatorId}
                  className="absolute inset-0 rounded-lg bg-surface shadow-sm"
                  transition={spring}
                />
              ) : null}
              <span className="relative">{label(item)}</span>
            </button>
          )
        })}
      </div>
    )
  }

  if (variant === 'enclosed') {
    return (
      <div className={cn('inline-flex overflow-hidden rounded-xl border border-line', className)}>
        {items.map((item, index) => {
          const active = item.value === value
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              className={cn(
                'cursor-pointer px-3 py-2 text-sm transition',
                index > 0 && 'border-s border-line',
                active ? 'bg-brand-solid text-white' : 'bg-surface text-muted hover:bg-surface-2 hover:text-ink',
              )}
            >
              {label(item)}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className={cn('flex items-center gap-1 border-b border-line', className)}>
      {items.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={cn(
              'relative cursor-pointer px-3 py-2 text-sm transition',
              active ? 'font-semibold text-ink' : 'text-muted hover:text-ink',
            )}
          >
            {label(item)}
            {active ? (
              <motion.span
                layoutId={indicatorId}
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand"
                transition={spring}
              />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}