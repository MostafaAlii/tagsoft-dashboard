import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, ChevronDown, Moon, Search, Sun } from 'lucide-react'
import { appConfig } from '@/core/config/app'
import { Dropdown, DropdownItem } from '@/shared/components/ui/Dropdown/Dropdown'
import { NotificationsMenu } from '@/shared/components/layout/NotificationsMenu'
import { UserMenu } from '@/shared/components/layout/UserMenu'

const languages = [
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
]

export function Header() {
  const { t, i18n } = useTranslation('nav')
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem(appConfig.storageKeys.theme, next ? 'dark' : 'light')
  }

  return (
    <header className="sticky top-4 z-30 flex items-center gap-2 rounded-[28px] border border-line bg-surface/70 px-4 py-2.5 shadow-[0_8px_30px_rgba(37,40,37,0.07)] backdrop-blur-xl">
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

      <Dropdown
        panelClassName="w-36"
        trigger={({ toggle }) => (
          <button
            type="button"
            onClick={toggle}
            className="flex cursor-pointer items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-muted hover:bg-surface-2 hover:text-ink"
          >
            {i18n.language === 'ar' ? 'EN' : 'ع'}
            <ChevronDown className="size-3" />
          </button>
        )}
      >
        {languages.map((lang) => (
          <DropdownItem key={lang.code} onClick={() => i18n.changeLanguage(lang.code)}>
            <span className="flex-1">{lang.label}</span>
            {i18n.language === lang.code ? <Check className="size-3.5 text-brand" /> : null}
          </DropdownItem>
        ))}
      </Dropdown>

      <button
        type="button"
        onClick={toggleTheme}
        className="cursor-pointer rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-ink"
        aria-label="toggle theme"
      >
        {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </button>

      <NotificationsMenu />

      <UserMenu />
    </header>
  )
}