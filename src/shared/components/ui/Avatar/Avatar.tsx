import { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/cn'

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

type AvatarProps = {
  src?: string | null
  alt?: string
  name?: string
  size?: AvatarSize
  status?: 'online' | 'offline' | 'busy'
  className?: string
}

const sizes: Record<AvatarSize, string> = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-[11px]',
  md: 'size-10 text-xs',
  lg: 'size-12 text-sm',
  xl: 'size-16 text-lg',
}

const statusColors = {
  online: 'bg-emerald-500',
  offline: 'bg-muted',
  busy: 'bg-amber-500',
}

function initials(name?: string) {
  if (!name) return ''
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
}

export function Avatar({ src, alt, name, size = 'md', status, className }: AvatarProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [src])

  const showImage = Boolean(src) && !failed
  const letters = initials(name)

  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'grid place-items-center overflow-hidden rounded-full border border-line bg-brand/10 font-semibold text-brand',
          sizes[size],
        )}
      >
        {showImage ? (
          <img
            src={src ?? undefined}
            alt={alt ?? name ?? ''}
            onError={() => setFailed(true)}
            className="size-full object-cover"
          />
        ) : letters ? (
          <span aria-hidden="true">{letters}</span>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-1/2" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        )}
      </span>

      {status ? (
        <span
          className={cn(
            'absolute bottom-0 end-0 size-2.5 rounded-full ring-2 ring-surface',
            statusColors[status],
          )}
        />
      ) : null}
    </span>
  )
}

type AvatarGroupProps = {
  items: { src?: string | null; name?: string }[]
  max?: number
  size?: AvatarSize
  className?: string
}

export function AvatarGroup({ items, max = 4, size = 'md', className }: AvatarGroupProps) {
  const shown = items.slice(0, max)
  const rest = items.length - shown.length

  return (
    <div className={cn('flex items-center', className)}>
      {shown.map((item, index) => (
        <Avatar
          key={index}
          src={item.src}
          name={item.name}
          size={size}
          className={index === 0 ? '' : '-ms-2 ring-2 ring-surface rounded-full'}
        />
      ))}

      {rest > 0 ? (
        <span
          className={cn(
            '-ms-2 grid place-items-center rounded-full border border-line bg-surface-2 font-semibold text-muted ring-2 ring-surface',
            sizes[size],
          )}
        >
          +{rest}
        </span>
      ) : null}
    </div>
  )
}
