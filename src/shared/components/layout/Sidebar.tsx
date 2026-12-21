import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Crown, PanelLeft, Search } from 'lucide-react'
import { appConfig } from '@/core/config/app'
import { navSections, type NavItem } from '@/core/config/nav'
import { cn } from '@/shared/lib/cn'

function isItemActive(pathname: string, item: NavItem) {
  if (item.path && item.path === pathname) return true
  return item.children?.some((c) => pathname === c.path || pathname.startsWith(c.path + '/')) ?? false
}

const spring = { type: 'spring', stiffness: 380, damping: 32 } as const

export function Sidebar() {
  const { t, i18n } = useTranslation('nav')
  const { pathname } = useLocation()
  const originX = i18n.language === 'ar' ? 'right' : 'left'

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(appConfig.storageKeys.sidebar) === '1',
  )

  const [openKeys, setOpenKeys] = useState<string[]>(() =>
    navSections.flatMap((s) => s.items).filter((i) => isItemActive(pathname, i)).map((i) => i.labelKey),
  )

  useEffect(() => {
    localStorage.setItem(appConfig.storageKeys.sidebar, collapsed ? '1' : '0')
  }, [collapsed])

  useEffect(() => {
    const active = navSections.flatMap((s) => s.items).filter((i) => isItemActive(pathname, i))
    if (active.length) {
      setOpenKeys((prev) => Array.from(new Set([...prev, ...active.map((i) => i.labelKey)])))
    }
  }, [pathname])

  const toggleKey = (key: string) =>
    setOpenKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))

  const hoverLayer = (
    <span
      className="absolute inset-0 scale-x-0 rounded-xl bg-surface-2 opacity-0 transition-all duration-200 group-hover:scale-x-100 group-hover:opacity-100"
      style={{ transformOrigin: originX }}
    />
  )

  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 264 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className="sticky top-4 my-4 ms-4 flex h-[calc(100vh-2rem)] shrink-0 flex-col overflow-hidden rounded-[28px] border border-line bg-surface/70 p-3 shadow-[0_8px_30px_rgba(16,19,34,0.08)] backdrop-blur-xl"
    >
      <div className={cn('flex items-center gap-2 px-1', collapsed && 'flex-col gap-1')}>
        <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-sm font-bold text-white">
          {t('appName').charAt(0)}
        </div>
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.span
              key="brand"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.15 }}
              className="flex-1 truncate text-sm font-semibold"
            >
              {t('appName')}
            </motion.span>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
          aria-label="collapse sidebar"
        >
          <PanelLeft className="size-4" />
        </button>
      </div>

      <button
        type="button"
        className={cn(
          'mt-3 flex items-center gap-2 rounded-xl border border-line bg-surface-2/60 text-xs text-muted hover:text-ink',
          collapsed ? 'justify-center py-2' : 'px-3 py-2',
        )}
      >
        <Search className="size-3.5 shrink-0" />
        {!collapsed && <span className="flex-1 text-start">{t('search')}</span>}
        {!collapsed && <kbd className="rounded border border-line px-1 text-[10px]">⌘K</kbd>}
      </button>

      <nav className="mt-3 flex-1 space-y-4 overflow-y-auto">
        {navSections.map((section) => (
          <div key={section.labelKey}>
            {!collapsed && (
              <p className="px-2 pb-1 text-[11px] font-medium tracking-wide text-muted">
                {t(section.labelKey)}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = isItemActive(pathname, item)
                const expanded = openKeys.includes(item.labelKey)

                if (!item.children) {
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
                        to={item.path!}
                        title={t(item.labelKey)}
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
                          <Icon className="size-4 transition-transform duration-200 group-hover:-translate-y-px" />
                        </motion.span>
                        {!collapsed && <span className="flex-1 truncate">{t(item.labelKey)}</span>}
                      </NavLink>
                    </div>
                  )
                }

                return (
                  <div key={item.labelKey}>
                    <div className="group relative">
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
                        onClick={() => toggleKey(item.labelKey)}
                        title={t(item.labelKey)}
                        className={cn(
                          'relative flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-sm',
                          active ? 'font-semibold text-brand' : 'text-muted',
                          collapsed && 'justify-center',
                        )}
                      >
                        <motion.span
                          animate={active ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                          transition={{ duration: 0.3, ease: 'easeOut' }}
                          className="shrink-0"
                        >
                          <Icon className="size-4 transition-transform duration-200 group-hover:-translate-y-px" />
                        </motion.span>
                        {!collapsed && <span className="flex-1 truncate text-start">{t(item.labelKey)}</span>}
                        {!collapsed && item.badge ? (
                          <span className="rounded-full bg-brand/10 px-1.5 text-[10px] font-semibold text-brand">
                            {item.badge}
                          </span>
                        ) : null}
                        {!collapsed && (
                          <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                            <ChevronDown className="size-3.5" />
                          </motion.span>
                        )}
                      </button>
                    </div>

                    <AnimatePresence initial={false}>
                      {!collapsed && expanded && (
                        <motion.div
                          key="children"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          className="ms-4 overflow-hidden border-s border-line ps-2"
                        >
                          <motion.div
                            initial="hidden"
                            animate="show"
                            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
                            className="space-y-1 py-1"
                          >
                            {item.children.map((child) => (
                              <motion.div
                                key={child.path}
                                variants={{
                                  hidden: { opacity: 0, x: -6 },
                                  show: { opacity: 1, x: 0 },
                                }}
                              >
                                <NavLink
                                  to={child.path}
                                  className={({ isActive }) =>
                                    cn(
                                      'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-muted hover:bg-surface-2 hover:text-ink',
                                      isActive && 'bg-surface-2 font-semibold text-brand',
                                    )
                                  }
                                >
                                  <span
                                    className="size-1.5 shrink-0 rounded-full"
                                    style={{ background: child.dot ?? '#94A3B8' }}
                                  />
                                  <span className="truncate">{t(child.labelKey)}</span>
                                </NavLink>
                              </motion.div>
                            ))}
                          </motion.div>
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
            className="mt-3 rounded-2xl border border-line bg-brand/5 p-3"
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Crown className="size-4 text-brand" />
              {t('pro.title')}
            </div>
            <p className="mt-1 text-[11px] text-muted">{t('pro.usage', { percent: 72 })}</p>
            <button
              type="button"
              className="mt-2 w-full rounded-lg bg-brand py-1.5 text-xs font-semibold text-white"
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
  )
}