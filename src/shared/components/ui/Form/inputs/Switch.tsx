import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & {
  label?: ReactNode
  hint?: ReactNode
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, hint, className, id, checked, ...rest },
  ref,
) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-center gap-3', className)}>
      <span className="relative inline-flex shrink-0">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          {...rest}
          className="peer sr-only"
        />
        <span className="h-5 w-9 rounded-full bg-line transition peer-checked:bg-brand" />
        <span className="pointer-events-none absolute start-0.5 top-0.5 size-4 rounded-full bg-white shadow transition peer-checked:start-[1.125rem]" />
      </span>

      {label || hint ? (
        <span className="min-w-0">
          {label ? <span className="block text-[13px] font-medium text-ink">{label}</span> : null}
          {hint ? <span className="block text-[12px] text-muted">{hint}</span> : null}
        </span>
      ) : null}
    </label>
  )
})