import { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/cn'

type ScrollProgressProps = {
  className?: string
}

export function ScrollProgress({ className }: ScrollProgressProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      setProgress(max > 0 ? Math.min((el.scrollTop / max) * 100, 100) : 0)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className={cn('pointer-events-none fixed inset-x-0 top-0 z-[150] h-0.5', className)}>
      <div
        className="h-full rounded-e-full bg-brand shadow-[0_0_12px_-2px_var(--color-brand)] transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}