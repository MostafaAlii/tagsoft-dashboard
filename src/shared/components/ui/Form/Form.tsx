import type { FormEvent, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

type FormProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  children: ReactNode
  columns?: 1 | 2
  className?: string
}

export function Form({ onSubmit, children, columns = 1, className }: FormProps) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={cn(
        columns === 2
          ? 'grid grid-cols-1 gap-4 md:grid-cols-2'
          : 'space-y-4',
        className,
      )}
    >
      {children}
    </form>
  )
}

export function FormActions({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-center justify-end gap-2 border-t border-line pt-4', className)}>
      {children}
    </div>
  )
}