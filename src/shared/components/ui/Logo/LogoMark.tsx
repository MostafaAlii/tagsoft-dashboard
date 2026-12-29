import { useId } from 'react'
import { cn } from '@/shared/lib/cn'

/**
 * The Tagsoft mark: the "T" built from two overlapping ribbon folds.
 *
 * The path data is copied 1:1 from public/img/logo/tagsoft-symbol.svg so the
 * vector stays the real artwork. Only the gradient stops are pulled out into
 * CSS variables (see --logo-pine-* / --logo-copper-* in globals.css) so the
 * same geometry reads on light and dark grounds and can be recoloured from one
 * place. Swap this file to swap the mark everywhere.
 */
export function LogoMark({
  className,
  title,
  ariaHidden,
}: {
  className?: string
  title?: string
  ariaHidden?: boolean
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const pine = `logo-pine-${uid}`
  const copper = `logo-copper-${uid}`

  return (
    <svg
      viewBox="60 65 540 510"
      className={cn('block h-full w-auto shrink-0', className)}
      role={ariaHidden ? 'presentation' : 'img'}
      aria-hidden={ariaHidden || undefined}
      aria-label={ariaHidden ? undefined : title}
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={pine} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--logo-pine-a)" />
          <stop offset="1" stopColor="var(--logo-pine-b)" />
        </linearGradient>
        <linearGradient id={copper} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--logo-copper-a)" />
          <stop offset="1" stopColor="var(--logo-copper-b)" />
        </linearGradient>
      </defs>

      <g transform="translate(40 65)">
        <path d="M20 92 C78 18 156 0 278 0 H560 C532 75 461 125 359 125 H20 Z" fill={`url(#${pine})`} />
        <path
          d="M278 128 H410 C373 185 331 235 280 294 L176 420 C142 460 94 490 20 510 L20 318 C20 249 55 192 112 155 C151 130 207 128 278 128Z"
          fill={`url(#${pine})`}
        />
        <path
          d="M285 190 C329 145 379 125 446 125 H520 C493 190 451 225 392 225 H317 C284 225 255 246 234 276 L115 448 C137 363 191 267 285 190Z"
          fill={`url(#${copper})`}
        />
        <path
          d="M317 225 H392 C451 225 493 190 520 125 C512 207 464 274 390 290 L235 324 C197 333 168 360 145 399 L20 510 C48 416 113 332 196 270 C233 242 272 225 317 225Z"
          fill={`url(#${copper})`}
          opacity=".98"
        />
      </g>
    </svg>
  )
}
