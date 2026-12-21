import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

export type AccordionItem = {
  value: string
  title: ReactNode
  content: ReactNode
}

type AccordionProps = {
  items: AccordionItem[]
  type?: 'single' | 'multiple'
  variant?: 'separated' | 'joined'
  defaultOpen?: string[]
  className?: string
}

export function Accordion({
  items,
  type = 'single',
  variant = 'separated',
  defaultOpen = [],
  className,
}: AccordionProps) {
  const [open, setOpen] = useState<string[]>(defaultOpen)

  const toggle = (value: string) => {
    setOpen((prev) => {
      if (prev.includes(value)) return prev.filter((item) => item !== value)
      return type === 'single' ? [value] : [...prev, value]
    })
  }

  return (
    <div
      className={cn(
        variant === 'separated'
          ? 'space-y-2'
          : 'divide-y divide-line overflow-hidden rounded-xl border border-line',
        className,
      )}
    >
      {items.map((item) => {
        const expanded = open.includes(item.value)

        return (
          <div
            key={item.value}
            className={cn(variant === 'separated' && 'rounded-xl border border-line bg-surface')}
          >
            <button
              type="button"
              onClick={() => toggle(item.value)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start text-sm font-medium text-ink"
            >
              {item.title}
              <motion.span
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="shrink-0"
              >
                <ChevronDown className="size-4 text-muted" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {expanded ? (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-3 text-[13px] text-muted">{item.content}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}