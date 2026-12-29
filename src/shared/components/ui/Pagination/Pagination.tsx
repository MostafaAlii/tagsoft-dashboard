import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

type PaginationProps = {
  page: number
  totalPages: number
  onChange: (page: number) => void
  variant?: 'numbers' | 'simple' | 'compact'
  siblingCount?: number
  className?: string
}

function getPages(current: number, total: number, siblings: number): (number | 'dots')[] {
  const totalSlots = siblings * 2 + 5
  if (total <= totalSlots) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const left = Math.max(current - siblings, 1)
  const right = Math.min(current + siblings, total)
  const showLeftDots = left > 2
  const showRightDots = right < total - 1

  if (!showLeftDots && showRightDots) {
    const count = 3 + 2 * siblings
    return [...Array.from({ length: count }, (_, i) => i + 1), 'dots', total]
  }

  if (showLeftDots && !showRightDots) {
    const count = 3 + 2 * siblings
    return [
      1,
      'dots',
      ...Array.from({ length: count }, (_, i) => total - count + 1 + i),
    ]
  }

  return [
    1,
    'dots',
    ...Array.from({ length: right - left + 1 }, (_, i) => left + i),
    'dots',
    total,
  ]
}

const buttonBase =
  'inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg border text-[13px] font-medium transition disabled:cursor-not-allowed disabled:opacity-40'

export function Pagination({
  page,
  totalPages,
  onChange,
  variant = 'numbers',
  siblingCount = 1,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const go = (next: number) => {
    if (next < 1 || next > totalPages || next === page) return
    onChange(next)
  }

  if (variant === 'simple') {
    return (
      <div className={cn('flex items-center justify-center gap-3', className)}>
        <button
          type="button"
          onClick={() => go(page - 1)}
          disabled={page === 1}
          className={cn(buttonBase, 'border-line text-muted hover:bg-surface-2 hover:text-ink')}
        >
          <ChevronRight className="size-4" />
        </button>

        <span className="text-[13px] text-muted">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => go(page + 1)}
          disabled={page === totalPages}
          className={cn(buttonBase, 'border-line text-muted hover:bg-surface-2 hover:text-ink')}
        >
          <ChevronLeft className="size-4" />
        </button>
      </div>
    )
  }

  const pages = getPages(page, totalPages, variant === 'compact' ? 0 : siblingCount)

  return (
    <div className={cn('flex items-center justify-center gap-1.5', className)}>
      {variant === 'numbers' ? (
        <button
          type="button"
          onClick={() => go(page - 1)}
          disabled={page === 1}
          className={cn(buttonBase, 'border-line text-muted hover:bg-surface-2 hover:text-ink')}
        >
          <ChevronRight className="size-4" />
        </button>
      ) : null}

      {pages.map((item, index) =>
        item === 'dots' ? (
          <span key={`dots-${index}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => go(item)}
            className={cn(
              buttonBase,
              item === page
                ? 'border-brand-solid bg-brand-solid text-white'
                : 'border-line text-muted hover:bg-surface-2 hover:text-ink',
            )}
          >
            {item}
          </button>
        ),
      )}

      {variant === 'numbers' ? (
        <button
          type="button"
          onClick={() => go(page + 1)}
          disabled={page === totalPages}
          className={cn(buttonBase, 'border-line text-muted hover:bg-surface-2 hover:text-ink')}
        >
          <ChevronLeft className="size-4" />
        </button>
      ) : null}
    </div>
  )
}