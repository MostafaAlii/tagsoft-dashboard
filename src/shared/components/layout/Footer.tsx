import { useTranslation } from 'react-i18next'

export function Footer() {
  const { t } = useTranslation('nav')

  return (
    <footer className="flex flex-col items-center justify-between gap-2 rounded-[28px] border border-line bg-surface/70 px-4 py-3 text-[11px] text-muted backdrop-blur-xl sm:flex-row">
      <span>
        © {new Date().getFullYear()} {t('appName')} — v0.1.0
      </span>
      <div className="flex items-center gap-4">
        <button type="button" className="hover:text-ink">{t('footer.privacy')}</button>
        <button type="button" className="hover:text-ink">{t('footer.terms')}</button>
        <button type="button" className="hover:text-ink">{t('footer.support')}</button>
      </div>
    </footer>
  )
}
