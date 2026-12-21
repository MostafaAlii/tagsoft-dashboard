import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'

type SpinnerProps = {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  const { t } = useTranslation('common')
  const dimensions =
    size === 'sm' ? 'size-3.5 border-2' : size === 'lg' ? 'size-8 border-[3px]' : 'size-5 border-2'

  return (
    <span
      role="status"
      aria-label={t('loading')}
      className={cn(
        'inline-block animate-spin rounded-full border-current border-t-transparent',
        dimensions,
        className,
      )}
    />
  )
}