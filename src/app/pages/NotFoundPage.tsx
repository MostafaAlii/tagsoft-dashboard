import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, LayoutDashboard } from 'lucide-react'
import { Avatar } from '@/shared/components/ui/Avatar/Avatar'
import { Button } from '@/shared/components/ui/Button/Button'

type NotFoundPageProps = {
  logoSrc?: string
}

export function NotFoundPage({ logoSrc }: NotFoundPageProps) {
  const { t } = useTranslation('common')
  const navigate = useNavigate()
  const appName = t('appName')

  const lockup = (tone: 'light' | 'dark') => (
    <div className="absolute inset-x-0 top-[46.5%] flex -translate-y-1/2 items-center justify-center gap-2.5">
      <span className="rounded-full bg-white p-0.5 shadow-[0_6px_16px_rgba(16,19,34,0.16)]">
        <Avatar src={logoSrc} name={appName} size="sm" />
      </span>
      <span
        className={
          tone === 'light'
            ? 'text-[15px] font-bold text-white'
            : 'text-[15px] font-bold text-ink'
        }
      >
        {appName}
      </span>
    </div>
  )

  return (
    <div className="relative flex min-h-[70vh] items-end justify-center overflow-hidden rounded-[28px] border border-line bg-surface px-4 pb-6 pt-24">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[54%] overflow-hidden bg-brand [clip-path:polygon(0_0,100%_0,100%_72%,0_100%)] rtl:[clip-path:polygon(0_0,100%_0,100%_100%,0_72%)]"
      >
        <span className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:22px_22px]" />
        <span className="absolute top-[6%] start-[6%] select-none text-[96px] font-extrabold leading-none tracking-[-4px] text-white/10 sm:text-[150px] sm:tracking-[-5px]">
          404
        </span>
        <span className="absolute -top-[60px] end-[-50px] size-[200px] rotate-45 rounded-[40px] bg-white/10" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [clip-path:polygon(0_0,100%_0,100%_39%,0_54%)] rtl:[clip-path:polygon(0_0,100%_0,100%_54%,0_39%)]"
      >
        {lockup('light')}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [clip-path:polygon(0_54%,100%_39%,100%_100%,0_100%)] rtl:[clip-path:polygon(0_39%,100%_54%,100%_100%,0_100%)]"
      >
        {lockup('dark')}
      </div>

      <div className="relative z-10 w-full max-w-[520px] rounded-3xl border border-line bg-surface p-6 text-center shadow-[0_24px_50px_rgba(16,19,34,0.10)]">
        <p className="text-[44px] font-extrabold leading-none tracking-[-1px] text-brand">404</p>

        <h1 className="mt-2.5 text-[17px] font-bold text-ink">{t('notFound.title')}</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">{t('notFound.description')}</p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={() => navigate('/')} icon={<LayoutDashboard className="size-4" />}>
            {t('notFound.back')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(-1)}
            icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}
          >
            {t('notFound.prev')}
          </Button>
        </div>
      </div>
    </div>
  )
}