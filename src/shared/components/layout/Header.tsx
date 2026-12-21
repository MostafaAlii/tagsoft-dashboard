import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Languages, Moon, Sun } from 'lucide-react'

export function Header({ title }: { title?: string }) {
  const { t, i18n } = useTranslation('nav')
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }

  const toggleLang = () => i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar')

  return (
    <header className="flex items-center justify-between border-b border-line bg-surface px-6 py-3">
      <h1 className="text-lg font-semibold">{title ?? t('nav.dashboard')}</h1>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleLang}
          className="flex items-center gap-1 rounded-card px-3 py-1.5 text-sm hover:bg-surface-2"
        >
          <Languages className="size-4" />
          {i18n.language === 'ar' ? 'EN' : 'ع'}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-card p-2 hover:bg-surface-2"
        >
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
      </div>
    </header>
  )
}