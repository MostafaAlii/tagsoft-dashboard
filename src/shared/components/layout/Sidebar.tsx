import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Crown, PanelLeft, Search, type LucideIcon } from 'lucide-react'
import { appConfig } from '@/core/config/app'
import { navSections } from '@/core/config/nav'
import { Logo } from '@/shared/components/ui/Logo'
import { cn } from '@/shared/lib/cn'

type NavNode = {
  labelKey: string
  path?: string
  icon?: LucideIcon
  badge?: number
  dot?: string
  children?: NavNode[]
}

type Translate = ReturnType<typeof useTranslation>['t']

const spring = { type: 'spring', stiffness: 380, damping: 32 } as const

function isPathMatch(pathname: string, path?: string) {
  if (!path) return false
  if (path === pathname) return true
  return path !== '/' && pathname.startsWith(path + '/')
}

function nodeMatches(pathname: string, node: NavNode): boolean {
  if (isPathMatch(pathname, node.path)) return true
  return node.children?.some((child) => nodeMatches(pathname, child)) ?? false
}

function activeChain(pathname: string, nodes: NavNode[], parentKey = ''): string[] | null {
  for (const node of nodes) {
    const key = parentKey ? `${parentKey}/${node.labelKey}` : node.labelKey
    if (isPathMatch(pathname, node.path)) return []
    if (node.children) {
      const chain = activeChain(pathname, node.children, key)
      if (chain) return [key, ...chain]
    }
  }
  return null
}

const parentOf = (key: string) => (key.includes('/') ? key.slice(0, key.lastIndexOf('/')) : '')

type Popover =
  | {
      kind: 'tip'
      key: string
      label: string
      top: number
      left?: number
      right?: number
      rtl: boolean
    }
  | { kind: 'menu'; key: string; top: number; left?: number; right?: number; rtl: boolean }

type SubTreeProps = {
  nodes: NavNode[]
  parentKey: string
  depth: number
  variant: 'expanded' | 'flyout'
  openKeys: Set<string>
  onToggle: (key: string) => void
  onNavigate: () => void
  t: Translate
}

function SubTree({ nodes, parentKey, depth, variant, openKeys, onToggle, onNavigate, t }: SubTreeProps) {
  return (
    <div
      className={cn(
        'relative space-y-1',
        variant === 'flyout'
          ? 'ms-2 border-s border-line/70 ps-2'
          : cn(depth === 1 ? 'ms-4' : 'ms-2', 'border-s border-line ps-2'),
      )}
    >
      {nodes.map((node) => {
        const key = parentKey ? `${parentKey}/${node.labelKey}` : node.labelKey
        const children = node.children ?? []
        const open = openKeys.has(key)

        if (!children.length) {
          return (
            <NavLink
              key={key}
              to={node.path ?? '#'}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-muted hover:bg-surface-2 hover:text-ink',
                  variant === 'flyout' &&
                    'rounded-full border border-line/70 bg-surface px-3 shadow-sm transition',
                  isActive && 'bg-surface-2 font-semibold text-brand',
                )
              }
            >
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ background: node.dot ?? 'var(--color-brand-soft)' }}
              />
              <span className="truncate">{t(node.labelKey)}</span>
            </NavLink>
          )
        }

        return (
          <div key={key}>
            <button
              type="button"
              onClick={() => onToggle(key)}
              className={cn(
                'flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-muted hover:bg-surface-2 hover:text-ink',
                variant === 'flyout' &&
                  'rounded-full border border-line/70 bg-surface px-3 shadow-sm transition',
              )}
            >
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ background: node.dot ?? 'var(--color-brand-soft)' }}
              />
              <span className="flex-1 truncate text-start">{t(node.labelKey)}</span>
              <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="size-3.5" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="sub"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <SubTree
                    nodes={children}
                    parentKey={key}
                    depth={depth + 1}
                    variant={variant}
                    openKeys={openKeys}
                    onToggle={onToggle}
                    onNavigate={onNavigate}
                    t={t}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

export function Sidebar() {
  const { t, i18n } = useTranslation('nav')
  const { pathname } = useLocation()
  const rtl = i18n.language === 'ar'
  const originX = rtl ? 'right' : 'left'
  const asideRef = useRef<HTMLElement>(null)

  const sections = navSections as { labelKey: string; items: NavNode[] }[]

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(appConfig.storageKeys.sidebar) === '1',
  )
  const [openKeys, setOpenKeys] = useState<Set<string>>(
    () => new Set(activeChain(pathname, sections.flatMap((s) => s.items)) ?? []),
  )
  const [popover, setPopover] = useState<Popover | null>(null)

  const anchorFor = (el: HTMLElement, kind: 'tip' | 'menu') => {
    const r = el.getBoundingClientRect()
    const isRtl = getComputedStyle(el).direction === 'rtl'
    const raw = kind === 'tip' ? r.top + r.height / 2 - 13 : r.top - 4
    const top = Math.max(8, Math.min(raw, window.innerHeight - 120))
    return isRtl
      ? { top, right: window.innerWidth - r.left + 10, rtl: true }
      : { top, left: r.right + 10, rtl: false }
  }

  const toggleOpen = (key: string) => {
    setOpenKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        for (const k of [...next]) {
          if (k === key || k.startsWith(key + '/')) next.delete(k)
        }
        return next
      }
      const parent = parentOf(key)
      for (const k of [...next]) {
        if (k !== parent && parentOf(k) === parent) next.delete(k)
      }
      next.add(key)
      return next
    })
  }

  useEffect(() => {
    localStorage.setItem(appConfig.storageKeys.sidebar, collapsed ? '1' : '0')
    setPopover(null)
  }, [collapsed])

  useEffect(() => {
    setPopover(null)
    const chain = activeChain(pathname, sections.flatMap((s) => s.items))
    if (chain) setOpenKeys(new Set(chain))
  }, [pathname])

  useEffect(() => {
    if (!popover) return

    const close = () => setPopover(null)
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (asideRef.current?.contains(target)) return
      if (target?.closest?.('[data-rail-popover]')) return
      close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }

    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)

    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [popover])

  const openMenu = sections
    .flatMap((s) => s.items)
    .find((i) => popover?.kind === 'menu' && i.labelKey === popover.key)

  const hoverLayer = (
    <span
      className="absolute inset-0 scale-x-0 rounded-xl bg-surface-2 opacity-0 transition-all duration-200 group-hover:scale-x-100 group-hover:opacity-100"
      style={{ transformOrigin: originX }}
    />
  )

  return (
    <>
      <motion.aside
        ref={asideRef}
        animate={{ width: collapsed ? 76 : 264 }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className="sticky top-4 z-40 my-4 ms-4 flex h-[calc(100vh-2rem)] shrink-0 flex-col rounded-[28px] border border-line bg-surface/70 p-3 shadow-[0_8px_30px_rgba(37,40,37,0.10)] backdrop-blur-xl"
      >
        <div className={cn('flex items-center gap-1 px-1', collapsed && 'flex-col gap-1')}>
          <AnimatePresence initial={false}>
            {collapsed ? (
              <motion.div
                key="logo-mark"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                className="grid w-full place-items-center"
              >
                <Logo variant="mark" size="sm" />
              </motion.div>
            ) : (
              <motion.div
                key="logo-lockup"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.15 }}
                className="min-w-0 flex-1"
              >
                <Logo variant="lockup" size="sm" />
              </motion.div>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="shrink-0 cursor-pointer rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
            aria-label="collapse sidebar"
          >
            <PanelLeft className="size-4" />
          </button>
        </div>

        <button
          type="button"
          className={cn(
            'mt-3 flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-2/60 text-xs text-muted hover:text-ink',
            collapsed ? 'justify-center py-2' : 'px-3 py-2',
          )}
        >
          <Search className="size-3.5 shrink-0" />
          {!collapsed && <span className="flex-1 text-start">{t('search')}</span>}
          {!collapsed && <kbd className="rounded border border-line px-1 text-[10px]">⌘K</kbd>}
        </button>

        <nav className="mt-3 flex-1 space-y-4 overflow-y-auto">
          {sections.map((section) => (
            <div key={section.labelKey}>
              {!collapsed && (
                <p className="px-2 pb-1 text-[11px] font-medium tracking-wide text-muted">
                  {t(section.labelKey)}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon
                  const active = nodeMatches(pathname, item)
                  const expanded = openKeys.has(item.labelKey)
                  const menuOpen = popover?.kind === 'menu' && popover.key === item.labelKey

                  if (!item.children?.length) {
                    return (
                      <div key={item.labelKey} className="group relative">
                        {hoverLayer}
                        {active && (
                          <>
                            <motion.span
                              layoutId="nav-active-bg"
                              className="absolute inset-0 rounded-xl bg-surface shadow-sm"
                              transition={spring}
                            />
                            <motion.span
                              layoutId="nav-active-bar"
                              className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-brand"
                              transition={spring}
                            />
                          </>
                        )}
                        <NavLink
                          to={item.path ?? '#'}
                          onMouseEnter={(e) =>
                            collapsed &&
                            setPopover({
                              kind: 'tip',
                              key: item.labelKey,
                              label: t(item.labelKey),
                              ...anchorFor(e.currentTarget, 'tip'),
                            })
                          }
                          onMouseLeave={() =>
                            setPopover((p) =>
                              p?.kind === 'tip' && p.key === item.labelKey ? null : p,
                            )
                          }
                          className={cn(
                            'relative flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm',
                            active ? 'font-semibold text-brand' : 'text-muted',
                            collapsed && 'justify-center',
                          )}
                        >
                          <motion.span
                            animate={active ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="shrink-0"
                          >
                            {Icon && (
                              <Icon className="size-4 transition-transform duration-200 group-hover:-translate-y-px" />
                            )}
                          </motion.span>
                          {!collapsed && <span className="flex-1 truncate">{t(item.labelKey)}</span>}
                        </NavLink>
                      </div>
                    )
                  }

                  return (
                    <div key={item.labelKey} className="group relative">
                      {hoverLayer}
                      {active && (
                        <motion.span
                          layoutId="nav-active-bar"
                          className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-brand"
                          transition={spring}
                        />
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          if (!collapsed) {
                            toggleOpen(item.labelKey)
                            return
                          }
                          const anchor = anchorFor(e.currentTarget, 'menu')
                          setPopover((prev) =>
                            prev?.kind === 'menu' && prev.key === item.labelKey
                              ? null
                              : { kind: 'menu', key: item.labelKey, ...anchor },
                          )
                        }}
                        className={cn(
                          'relative flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-sm',
                          active ? 'font-semibold text-brand' : 'text-muted',
                          collapsed && 'justify-center',
                          menuOpen && 'bg-surface-2 text-ink',
                        )}
                      >
                        <motion.span
                          animate={active ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                          transition={{ duration: 0.3, ease: 'easeOut' }}
                          className="shrink-0"
                        >
                          {Icon && (
                            <Icon className="size-4 transition-transform duration-200 group-hover:-translate-y-px" />
                          )}
                        </motion.span>
                        {!collapsed && (
                          <span className="flex-1 truncate text-start">{t(item.labelKey)}</span>
                        )}
                        {!collapsed && item.badge ? (
                          <span className="rounded-full bg-brand/10 px-1.5 text-[10px] font-semibold text-brand">
                            {item.badge}
                          </span>
                        ) : null}
                        {!collapsed && (
                          <motion.span
                            animate={{ rotate: expanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown className="size-3.5" />
                          </motion.span>
                        )}
                      </button>

                      <AnimatePresence initial={false}>
                        {!collapsed && expanded && (
                          <motion.div
                            key="children"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className="relative overflow-hidden py-1"
                          >
                            <SubTree
                              nodes={item.children}
                              parentKey={item.labelKey}
                              depth={1}
                              variant="expanded"
                              openKeys={openKeys}
                              onToggle={toggleOpen}
                              onNavigate={() => setPopover(null)}
                              t={t}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              key="pro"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="mt-3 rounded-2xl border border-accent/25 bg-accent/5 p-3"
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Crown className="size-4 text-accent" />
                {t('pro.title')}
              </div>
              <p className="mt-1 text-[11px] text-muted">{t('pro.usage', { percent: 72 })}</p>
              <button
                type="button"
                className="mt-2 w-full cursor-pointer rounded-lg bg-brand-solid py-1.5 text-xs font-semibold text-white"
              >
                {t('pro.upgrade')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className={cn('mt-3 flex items-center gap-2 rounded-2xl p-1', collapsed && 'justify-center')}>
          <div className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft/30 text-xs font-bold text-brand">
            م
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">مصطفى علي</p>
              <p className="truncate text-[11px] text-muted">مدير النظام</p>
            </div>
          )}
        </div>
      </motion.aside>

      {createPortal(
        <AnimatePresence>
          {collapsed && popover?.kind === 'tip' && (
            <motion.div
              key="rail-tip"
              data-rail-popover
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              style={{
                position: 'fixed',
                top: popover.top,
                left: popover.left,
                right: popover.right,
              }}
              className="pointer-events-none z-[120] whitespace-nowrap rounded-full border border-line bg-ink px-2.5 py-1 text-[11px] font-medium text-surface shadow-lg"
            >
              {popover.label}
            </motion.div>
          )}

          {collapsed && popover?.kind === 'menu' && openMenu?.children?.length ? (
            <motion.div
              key="rail-menu"
              data-rail-popover
              initial={{ opacity: 0, x: popover.rtl ? 10 : -10, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: popover.rtl ? 10 : -10, scale: 0.97 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              style={{
                position: 'fixed',
                top: popover.top,
                left: popover.left,
                right: popover.right,
              }}
              className="z-[120] max-h-[70vh] w-60 overflow-y-auto rounded-2xl border border-line bg-surface/95 p-1.5 shadow-[0_18px_40px_rgba(37,40,37,0.18)] backdrop-blur-xl"
            >
              <p className="px-2 pb-1 pt-0.5 text-[11px] font-semibold text-muted">
                {t(openMenu.labelKey)}
              </p>
              <SubTree
                nodes={openMenu.children}
                parentKey={openMenu.labelKey}
                depth={1}
                variant="flyout"
                openKeys={openKeys}
                onToggle={toggleOpen}
                onNavigate={() => setPopover(null)}
                t={t}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
