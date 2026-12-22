import { cn } from '@/shared/lib/cn'

type SkeletonProps = {
  variant?: 'rect' | 'text' | 'circle'
  className?: string
}

export function Skeleton({ variant = 'rect', className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-line/70',
        variant === 'circle' ? 'rounded-full' : variant === 'text' ? 'h-3 rounded-md' : 'rounded-xl',
        className,
      )}
    />
  )
}

type SkeletonTextProps = {
  lines?: number
  className?: string
}

export function SkeletonText({ lines = 3, className }: SkeletonTextProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          variant="text"
          className={index === lines - 1 ? 'w-2/3' : 'w-full'}
        />
      ))}
    </div>
  )
}