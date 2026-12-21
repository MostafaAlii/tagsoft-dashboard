import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { navItems, type NavItem } from '@/core/config/nav'
import { cn } from '@/shared/lib/cn'

function isItemActive(pathname: string, item: NavItem) {
  if (item.path && item.path === pathname) return true
  return item.children?.some((c) => pathname === c.path || pathname.startsWith(c.path + '/')) ?? false
}

export function Sidebar() {
  const { t } = useTranslation('nav')
  const { pathname } = useLocation()
  const [open, setOpen] = useState<string[]>(() =>
    navItems.filter((i) => isItemActive(pathname, i)).map((i) => i.labelKey),
  )

  const toggle = (key: string) =>
    setOpen((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))

  return (
    <aside className="min-h-screen w-64 shrink-0 border-e border-line bg-surface p-3">
      <div className="px-2 py-3 text-lg font-bold text-brand">{t('appName')}</div>

      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isItemActive(pathname, item)

          if (!item.children) {
            return (
              <NavLink
                key={item.labelKey}
                to={item.path!}
                className={cn(
                  'flex items-center gap-2 rounded-card px-3 py-2 text-sm hover:bg-surface-2',
                  active && 'bg-surface-2 font-semibold text-brand',
                )}
              >
                <Icon className="size-4" />
                {t(item.labelKey)}
              </NavLink>
            )
          }

          const expanded = open.includes(item.labelKey)

          return (
            <div key={item.labelKey}>
              <button
                type="button"
                onClick={() => toggle(item.labelKey)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-card px-3 py-2 text-sm hover:bg-surface-2',
                  active && 'font-semibold text-brand',
                )}
              >
                <Icon className="size-4" />
                <span className="flex-1 text-start">{t(item.labelKey)}</span>
                <ChevronDown
                  className={cn('size-4 transition-transform', expanded && 'rotate-180')}
                />
              </button>

              {expanded && (
                <div className="ms-6 mt-1 flex flex-col gap-1 border-s border-line ps-2">
                  {item.children.map((child) => (
                    <NavLink
                      key={child.path}
                      to={child.path}
                      className={({ isActive }) =>
                        cn(
                          'rounded-card px-3 py-1.5 text-sm hover:bg-surface-2',
                          isActive && 'bg-surface-2 font-semibold text-brand',
                        )
                      }
                    >
                      {t(child.labelKey)}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}