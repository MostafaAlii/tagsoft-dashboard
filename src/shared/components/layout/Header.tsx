import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { Bell, ChevronDown, LogOut, Moon, Search, Settings, Sun, User } from 'lucide-react'
import { appConfig } from '@/core/config/app'

export function Header() {
  const { t, i18n } = useTranslation('nav')
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem(appConfig.storageKeys.theme, next ? 'dark' : 'light')
  }

  const toggleLang = () => i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar')

  return (
    <header className="sticky top-4 z-30 flex items-center gap-2 rounded-[28px] border border-line bg-surface/70 px-4 py-2.5 shadow-[0_8px_30px_rgba(16,19,34,0.06)] backdrop-blur-xl">
      <div className="hidden items-center gap-1 text-xs text-muted sm:flex">
        <span>Workspace</span>
        <span>/</span>
        <span className="font-semibold text-ink">{t('nav.dashboard')}</span>
      </div>

      <div className="relative ms-auto hidden w-72 items-center md:flex">
        <Search className="pointer-events-none absolute start-3 size-4 text-muted" />
        <input
          placeholder={t('search')}
          className="w-full rounded-xl border border-line bg-surface-2/60 py-2 ps-9 pe-12 text-sm outline-none focus:border-brand"
        />
        <kbd className="absolute end-2 rounded border border-line px-1 text-[10px] text-muted">⌘K</kbd>
      </div>

      <button
        type="button"
        onClick={toggleLang}
        className="rounded-xl px-2 py-1.5 text-xs font-semibold text-muted hover:bg-surface-2 hover:text-ink"
      >
        {i18n.language === 'ar' ? 'EN' : 'ع'}
      </button>

      <button
        type="button"
        onClick={toggleTheme}
        className="rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-ink"
        aria-label="toggle theme"
      >
        {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </button>

      <button
        type="button"
        className="relative rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-ink"
        aria-label="notifications"
      >
        <Bell className="size-4" />
        <span className="absolute end-1.5 top-1.5 size-1.5 rounded-full bg-red-500" />
      </button>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-surface-2"
        >
          <span className="grid size-8 place-items-center rounded-full bg-brand-soft/30 text-xs font-bold text-brand">
            م
          </span>
          <span className="hidden text-start sm:block">
            <span className="block text-xs font-semibold">مصطفى علي</span>
            <span className="block text-[11px] text-muted">مدير النظام</span>
          </span>
          <ChevronDown className="size-3.5 text-muted" />
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="absolute end-0 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-surface p-1 shadow-xl"
            >
              <div className="border-b border-line px-3 py-2">
                <p className="text-xs font-semibold">مصطفى علي</p>
                <p className="text-[11px] text-muted">mostafa@tagsoft.app</p>
              </div>

              <button type="button" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-surface-2">
                <User className="size-3.5" /> {t('user.profile')}
              </button>
              <button type="button" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-surface-2">
                <Settings className="size-3.5" /> {t('user.settings')}
              </button>
              <button type="button" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-600 hover:bg-red-50">
                <LogOut className="size-3.5" /> {t('user.logout')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}