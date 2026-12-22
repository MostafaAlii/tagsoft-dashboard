import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'

type ErrorBoundaryProps = { children: ReactNode }
type ErrorBoundaryState = { error: Error | null }

function ErrorFallback({ error, onReset }: { error: Error; onReset: () => void }) {
  const { t } = useTranslation('common')

  return (
    <div className="grid min-h-[60vh] place-items-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-red-500/10 text-red-600">
          <AlertTriangle className="size-6" />
        </span>

        <h1 className="mt-4 text-base font-semibold text-ink">{t('error.title')}</h1>
        <p className="mt-1 text-[13px] text-muted">{t('error.description')}</p>

        {import.meta.env.DEV && error.message ? (
          <pre
            dir="ltr"
            className="mt-3 max-h-32 overflow-auto rounded-lg bg-surface-2 p-3 text-start text-[11px] text-muted"
          >
            {error.message}
          </pre>
        ) : null}

        <div className="mt-5 flex justify-center gap-2">
          <Button variant="secondary" onClick={onReset}>
            {t('error.retry')}
          </Button>
          <Button onClick={() => window.location.assign('/')}>{t('error.home')}</Button>
        </div>
      </div>
    </div>
  )
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  reset = () => this.setState({ error: null })

  render() {
    const { error } = this.state
    if (error) return <ErrorFallback error={error} onReset={this.reset} />
    return this.props.children
  }
}
