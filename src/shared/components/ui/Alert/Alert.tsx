import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

type AlertVariant = 'success' | 'error' | 'warning' | 'info'

type AlertProps = {
  variant?: AlertVariant
  title?: ReactNode
  children?: ReactNode
  onClose?: () => void
  className?: string
}

const styles: Record<AlertVariant, { icon: typeof Info; box: string; iconColor: string }> = {
  success: {
    icon: CheckCircle2,
    box: 'border-emerald-500/30 bg-emerald-500/10',
    iconColor: 'text-emerald-500',
  },
  error: {
    icon: XCircle,
    box: 'border-red-500/30 bg-red-500/10',
    iconColor: 'text-red-500',
  },
  warning: {
    icon: AlertTriangle,
    box: 'border-amber-500/30 bg-amber-500/10',
    iconColor: 'text-amber-500',
  },
  info: {
    icon: Info,
    box: 'border-brand/30 bg-brand/10',
    iconColor: 'text-brand',
  },
}

export function Alert({ variant = 'info', title, children, onClose, className }: AlertProps) {
  const { t } = useTranslation('common')
  const { icon: Icon, box, iconColor } = styles[variant]

  return (
    <div
      role="alert"
      className={cn('flex items-start gap-3 rounded-xl border p-3 text-sm', box, className)}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', iconColor)} />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold text-ink">{title}</p> : null}
        {children ? (
          <div className={cn('text-[13px] text-muted', title && 'mt-0.5')}>{children}</div>
        ) : null}
      </div>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label={t('close')}
          className="cursor-pointer rounded-md p-1 text-muted transition hover:bg-surface-2 hover:text-ink"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  )
}