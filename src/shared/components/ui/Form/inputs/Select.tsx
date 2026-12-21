import { forwardRef, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { invalid, className, children, ...rest },
  ref,
) {
  return (
    <div className="relative">
      <select
        ref={ref}
        {...rest}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-10 w-full appearance-none rounded-xl border bg-surface px-3 pe-9 text-sm text-ink outline-none transition focus:ring-2 focus:ring-brand/20',
          invalid ? 'border-red-500 focus:border-red-500' : 'border-line focus:border-brand',
          className,
        )}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-muted" />
    </div>
  )
})