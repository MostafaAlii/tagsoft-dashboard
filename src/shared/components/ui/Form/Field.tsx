import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type FieldRenderProps = {
  id: string
  invalid: boolean
  'aria-describedby'?: string
}

type FieldProps = {
  label?: ReactNode
  hint?: ReactNode
  error?: string
  required?: boolean
  className?: string
  children: (props: FieldRenderProps) => ReactNode
}

export function Field({ label, hint, error, required, className, children }: FieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const invalid = Boolean(error)
  const message = error ?? hint

  return (
    <div className={cn('space-y-1.5', className)}>
      {label ? (
        <label htmlFor={id} className="block text-[13px] font-medium text-ink">
          {label}
          {required ? <span className="ms-0.5 text-red-500">*</span> : null}
        </label>
      ) : null}

      {children({ id, invalid, 'aria-describedby': message ? messageId : undefined })}

      {message ? (
        <p id={messageId} className={cn('text-[12px]', invalid ? 'text-red-500' : 'text-muted')}>
          {message}
        </p>
      ) : null}
    </div>
  )
}