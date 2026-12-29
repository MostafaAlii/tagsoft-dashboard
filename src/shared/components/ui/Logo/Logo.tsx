import { cn } from '@/shared/lib/cn'
import { LogoMark } from './LogoMark'

type LogoVariant = 'lockup' | 'mark'
type LogoTone = 'auto' | 'onDark'
type LogoSize = 'sm' | 'md' | 'lg'

const markHeight: Record<LogoSize, string> = {
  sm: 'h-8',
  md: 'h-9',
  lg: 'h-14',
}

const dividerHeight: Record<LogoSize, string> = {
  sm: 'h-7',
  md: 'h-8',
  lg: 'h-12',
}

const latinSize: Record<LogoSize, string> = {
  sm: 'text-[15px]',
  md: 'text-[17px]',
  lg: 'text-[26px]',
}

const arabicSize: Record<LogoSize, string> = {
  sm: 'text-[10px]',
  md: 'text-[11px]',
  lg: 'text-[15px]',
}

type LogoProps = {
  /** `lockup` = mark + divider + wordmark, `mark` = the symbol alone. */
  variant?: LogoVariant
  /** `auto` follows the theme; `onDark` is for the mark sitting on a pine ground. */
  tone?: LogoTone
  size?: LogoSize
  /** The Arabic line under the wordmark. */
  showTagline?: boolean
  /** Accessible name. */
  title?: string
  className?: string
  markClassName?: string
}

/**
 * Tagsoft logo. The artwork lives in LogoMark (the real vector from
 * public/img/logo); the wordmark is set in the app font so it stays crisp and
 * follows the theme. Colours come from the --logo-* variables in globals.css.
 */
export function Logo({
  variant = 'lockup',
  tone = 'auto',
  size = 'md',
  showTagline = true,
  title = 'Tagsoft',
  className,
  markClassName,
}: LogoProps) {
  const toneClass = tone === 'onDark' && 'logo-on-dark'
  const label = showTagline ? `${title} · تاج سوفت` : title

  if (variant === 'mark') {
    return (
      <span className={cn('inline-flex items-center justify-center', toneClass, className)}>
        <LogoMark className={cn(markHeight[size], markClassName)} title={label} />
      </span>
    )
  }

  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-flex min-w-0 items-center', toneClass, className)}
    >
      <LogoMark className={cn(markHeight[size], markClassName)} ariaHidden />

      <span
        aria-hidden="true"
        className={cn('mx-2.5 w-px shrink-0 bg-[var(--logo-divider)]', dividerHeight[size])}
      />

      <span aria-hidden="true" className="min-w-0 leading-none">
        <span
          className={cn(
            'block truncate font-bold tracking-[-0.02em] text-[var(--logo-wordmark)]',
            latinSize[size],
          )}
        >
          Tagsoft
        </span>
        {showTagline ? (
          <span
            className={cn(
              'mt-1 block truncate font-semibold text-[var(--logo-wordmark)] opacity-80',
              arabicSize[size],
            )}
          >
            تاج سوفت
          </span>
        ) : null}
      </span>
    </span>
  )
}
