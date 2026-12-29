import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/components/ui/Button/Button'

export type WizardStep = {
  id: string
  label: string
  content: ReactNode
  validate?: () => boolean | Promise<boolean>
}

type FormWizardProps = {
  steps: WizardStep[]
  onFinish: () => void
  onStepChange?: (index: number) => void
  nextLabel?: string
  backLabel?: string
  finishLabel?: string
  className?: string
}

export function FormWizard({
  steps,
  onFinish,
  onStepChange,
  nextLabel,
  backLabel,
  finishLabel,
  className,
}: FormWizardProps) {
  const { t } = useTranslation('common')
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)

  const step = steps[index]
  const isLast = index === steps.length - 1

  const go = async (next: number) => {
    if (next > index && step.validate) {
      setBusy(true)
      const valid = await step.validate()
      setBusy(false)
      if (!valid) return
    }
    setIndex(next)
    onStepChange?.(next)
  }

  return (
    <div className={cn('space-y-5', className)}>
      <ol className="flex items-center gap-2">
        {steps.map((item, i) => {
          const done = i < index
          const current = i === index
          return (
            <li key={item.id} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full border text-[12px] font-semibold',
                  done && 'border-brand-solid bg-brand-solid text-white',
                  current && 'border-brand text-brand',
                  !done && !current && 'border-line text-muted',
                )}
              >
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span
                className={cn(
                  'truncate text-[12px]',
                  current ? 'font-semibold text-ink' : 'text-muted',
                )}
              >
                {item.label}
              </span>
              {i < steps.length - 1 ? (
                <span className={cn('h-px flex-1', done ? 'bg-brand' : 'bg-line')} />
              ) : null}
            </li>
          )
        })}
      </ol>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          {step.content}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
        <Button
          variant="secondary"
          onClick={() => go(index - 1)}
          disabled={index === 0 || busy}
        >
          {backLabel ?? t('back')}
        </Button>

        <Button
          onClick={() => (isLast ? onFinish() : go(index + 1))}
          loading={busy}
        >
          {isLast ? (finishLabel ?? t('finish')) : (nextLabel ?? t('next'))}
        </Button>
      </div>
    </div>
  )
}