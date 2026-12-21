import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

export type BreadcrumbItem = {
  label: string
  to?: string
}

type BreadcrumbsProps = {
  items: BreadcrumbItem[]
  className?: string
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="breadcrumbs" className={cn('flex flex-wrap items-center gap-1 text-xs', className)}>
      {items.map((item, index) => {
        const last = index === items.length - 1

        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1">
            {item.to && !last ? (
              <Link to={item.to} className="text-muted transition hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span className={cn('text-muted', last && 'font-semibold text-ink')}>{item.label}</span>
            )}

            {!last ? <ChevronRight className="size-3.5 text-muted/60 rtl:rotate-180" /> : null}
          </span>
        )
      })}
    </nav>
  )
}