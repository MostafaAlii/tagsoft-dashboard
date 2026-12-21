import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/shared/lib/cn'

type DropdownContextValue = { id: string; depth: number; close: () => void }

const DropdownContext = createContext<DropdownContextValue | null>(null)

type DropdownProps = {
  trigger: (state: { open: boolean; toggle: () => void }) => ReactNode
  children: ReactNode
  footer?: ReactNode
  align?: 'start' | 'end'
  matchTriggerWidth?: boolean
  panelClassName?: string
}

export function Dropdown({
  trigger,
  children,
  footer,
  align = 'end',
  matchTriggerWidth = false,
  panelClassName,
}: DropdownProps) {
  const parent = useContext(DropdownContext)
  const idRef = useRef(`dd-${Math.random().toString(36).slice(2, 9)}`)
  const depth = (parent?.depth ?? -1) + 1

  const wrapRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; left?: number; right?: number; width?: number } | null>(null)

  const place = useCallback(() => {
    const el = wrapRef.current
    if (!el) return

    const r = el.getBoundingClientRect()
    const isRtl = getComputedStyle(el).direction === 'rtl'
    const width = matchTriggerWidth ? r.width : undefined
    const panelWidth = width ?? 320
    const top = r.bottom + 8
    const alignToRight = align === 'start' ? isRtl : !isRtl

    if (alignToRight) {
      const right = Math.max(
        8,
        Math.min(window.innerWidth - r.right, window.innerWidth - panelWidth - 8),
      )
      setPos({ top, right, width })
    } else {
      const left = Math.max(8, Math.min(r.left, window.innerWidth - panelWidth - 8))
      setPos({ top, left, width })
    }
  }, [align, matchTriggerWidth])

  useLayoutEffect(() => {
    if (open) place()
  }, [open, place])

  useEffect(() => {
    if (!open) return

    const observer = new MutationObserver(() => place())
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir', 'lang', 'class'],
    })

    return () => observer.disconnect()
  }, [open, place])

  useEffect(() => {
    if (!open) return

    const close = () => setOpen(false)

    const isInsideOwnTree = (panel: HTMLElement) => {
      let current: HTMLElement | null = panel
      let guard = 0
      while (current && guard < 12) {
        if (current.dataset.ddPanel === idRef.current) return true
        const parentId: string | undefined = current.dataset.ddParent
        current = parentId
          ? (document.querySelector(`[data-dd-panel="${parentId}"]`) as HTMLElement | null)
          : null
        guard += 1
      }
      return false
    }

    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const panel = target?.closest?.('[data-dd-panel]') as HTMLElement | null
      if (panel) {
        if (isInsideOwnTree(panel)) return
        close()
        return
      }
      if (wrapRef.current?.contains(target)) return
      close()
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }

    const onScroll = (e: Event) => {
      const target = e.target as Node | null
      if (target && panelRef.current?.contains(target)) return
      close()
    }

    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', close)

    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  return (
    <>
      <div ref={wrapRef} className="relative">
        {trigger({ open, toggle: () => setOpen((v) => !v) })}
      </div>

      {createPortal(
        <AnimatePresence>
          {open && pos && (
            <motion.div
              ref={panelRef}
              data-dd-panel={idRef.current}
              data-dd-parent={parent?.id ?? ''}
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              style={{
                position: 'fixed',
                top: pos.top,
                left: pos.left,
                right: pos.right,
                width: pos.width,
                zIndex: 130 + depth * 10,
              }}
              className={cn(
                'w-80 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_18px_40px_rgba(16,19,34,0.18)]',
                panelClassName,
              )}
            >
              <DropdownContext.Provider
                value={{ id: idRef.current, depth, close: () => setOpen(false) }}
              >
                {children}
                {footer ? <div className="border-t border-line">{footer}</div> : null}
              </DropdownContext.Provider>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}

export function DropdownLabel({ children }: { children: ReactNode }) {
  return <p className="px-3 pb-1 pt-2 text-[11px] font-semibold text-muted">{children}</p>
}

export function DropdownItem({
  children,
  onClick,
  keepOpen = false,
  className,
}: {
  children: ReactNode
  onClick?: () => void
  keepOpen?: boolean
  className?: string
}) {
  const context = useContext(DropdownContext)

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.()
        if (!keepOpen) context?.close()
      }}
      className={cn(
        'flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-start text-sm text-muted transition hover:bg-surface-2 hover:text-ink',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function DropdownSeparator() {
  return <div className="my-1 h-px bg-line" />
}