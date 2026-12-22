import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type CardVariant = 'surface' | 'flat' | 'outline'
type CardPadding = 'none' | 'sm' | 'md' | 'lg'

type CardProps = {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  variant?: CardVariant
  padding?: CardPadding
  interactive?: boolean
  className?: string
  bodyClassName?: string
}

const variants: Record<CardVariant, string> = {
  surface: 'border-line bg-surface',
  flat: 'border-transparent bg-surface-2',
  outline: 'border-line bg-transparent',
}

const padsX: Record<CardPadding, string> = {
  none: '',
  sm: 'px-3',
  md: 'px-4',
  lg: 'px-6',
}

const padsY: Record<CardPadding, string> = {
  none: '',
  sm: 'py-2',
  md: 'py-4',
  lg: 'py-6',
}

export function Card({
  title,
  description,
  action,
  footer,
  children,
  variant = 'surface',
  padding = 'md',
  interactive = false,
  className,
  bodyClassName,
}: CardProps) {
  const hasHeader = Boolean(title || description || action)
  const padded = padding !== 'none'

  return (
    <section
      className={cn(
        'rounded-2xl border transition-colors',
        variants[variant],
        interactive && 'cursor-pointer hover:border-brand/40',
        className,
      )}
    >
      {hasHeader ? (
        <header
          className={cn(
            'flex items-start justify-between gap-3',
            padsX[padding],
            padded && 'pt-4 pb-3',
          )}
        >
          <div className="min-w-0">
            {title ? <h3 className="text-sm font-semibold text-ink">{title}</h3> : null}
            {description ? (
              <p className="mt-0.5 text-[12.5px] text-muted">{description}</p>
            ) : null}
          </div>

          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      ) : null}

      <div
        className={cn(
          padsX[padding],
          padsY[padding],
          hasHeader && padded && 'pt-0',
          bodyClassName,
        )}
      >
        {children}
      </div>

      {footer ? (
        <footer
          className={cn(
            'border-t border-line',
            padsX[padding],
            padded && 'py-3',
          )}
        >
          {footer}
        </footer>
      ) : null}
    </section>
  )
}