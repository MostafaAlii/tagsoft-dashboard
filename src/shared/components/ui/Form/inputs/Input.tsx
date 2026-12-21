import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
  icon?: ReactNode
  trailing?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, icon, trailing, className, ...rest },
  ref,
) {
  return (
    <div className="relative">
      {icon ? (
        <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-muted">
          {icon}
        </span>
      ) : null}

      <input
        ref={ref}
        {...rest}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-10 w-full rounded-xl border bg-surface px-3 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:ring-2 focus:ring-brand/20',
          icon && 'ps-9',
          trailing && 'pe-9',
          invalid ? 'border-red-500 focus:border-red-500' : 'border-line focus:border-brand',
          className,
        )}
      />

      {trailing ? (
        <span className="absolute inset-y-0 end-3 flex items-center text-muted">{trailing}</span>
      ) : null}
    </div>
  )
})