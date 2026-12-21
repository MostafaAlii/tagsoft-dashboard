import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label?: ReactNode
  hint?: ReactNode
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, hint, className, id, ...rest },
  ref,
) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-2', className)}>
      <input
        ref={ref}
        id={id}
        type="checkbox"
        {...rest}
        className="mt-0.5 size-4 cursor-pointer rounded border-line accent-brand focus:ring-2 focus:ring-brand/30"
      />
      {label || hint ? (
        <span className="min-w-0">
          {label ? <span className="block text-[13px] font-medium text-ink">{label}</span> : null}
          {hint ? <span className="block text-[12px] text-muted">{hint}</span> : null}
        </span>
      ) : null}
    </label>
  )
})