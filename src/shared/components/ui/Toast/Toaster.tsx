import { useTranslation } from 'react-i18next'
import { Toaster as SonnerToaster } from 'sonner'

export function Toaster() {
  const { i18n } = useTranslation()

  return (
    <SonnerToaster
      position="top-center"
      richColors
      closeButton
      dir={i18n.dir() === 'rtl' ? 'rtl' : 'ltr'}
      toastOptions={{
        classNames: {
          toast: 'rounded-2xl border border-line bg-surface text-ink shadow-[0_18px_40px_rgba(16,19,34,0.18)]',
          title: 'text-sm font-semibold',
          description: 'text-xs text-muted',
          closeButton: 'bg-surface border border-line text-muted',
        },
      }}
    />
  )
}
