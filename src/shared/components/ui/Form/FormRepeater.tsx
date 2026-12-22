import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'
import { cn } from '@/shared/lib/cn'

type FormRepeaterProps<T> = {
  items: T[]
  onChange: (items: T[]) => void
  createItem: () => T
  renderItem: (item: T, index: number) => ReactNode
  addLabel: string
  removeLabel?: string
  moveUpLabel?: string
  moveDownLabel?: string
  emptyLabel?: string
  itemTitle?: (index: number) => string
  min?: number
  max?: number
  disabled?: boolean
  className?: string
}

export function FormRepeater<T>({
  items,
  onChange,
  createItem,
  renderItem,
  addLabel,
  removeLabel,
  moveUpLabel,
  moveDownLabel,
  emptyLabel,
  itemTitle,
  min = 0,
  max,
  disabled = false,
  className,
}: FormRepeaterProps<T>) {
  const canAdd = max === undefined || items.length < max
  const canRemove = items.length > min

  const add = () => {
    if (disabled || !canAdd) return
    onChange([...items, createItem()])
  }

  const remove = (index: number) => {
    if (disabled || !canRemove) return
    onChange(items.filter((_, i) => i !== index))
  }

  const move = (index: number, direction: -1 | 1) => {
    if (disabled) return
    const target = index + direction
    if (target < 0 || target >= items.length) return
    const next = [...items]
    const current = next[index]
    next[index] = next[target]
    next[target] = current
    onChange(next)
  }

  return (
    <div className={cn('space-y-3', className)}>
      {items.length === 0 && emptyLabel ? (
        <div className="rounded-xl border border-dashed border-line bg-surface-2/40 px-4 py-6 text-center text-[13px] text-muted">
          {emptyLabel}
        </div>
      ) : null}

      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-line bg-surface p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-muted">
              {itemTitle ? itemTitle(index) : index + 1}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={disabled || index === 0}
                aria-label={moveUpLabel}
                className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowUp className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={disabled || index === items.length - 1}
                aria-label={moveDownLabel}
                className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowDown className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => remove(index)}
                disabled={disabled || !canRemove}
                aria-label={removeLabel}
                className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted transition-colors hover:bg-red-500/10 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>

          {renderItem(item, index)}
        </div>
      ))}

      <Button
        type="button"
        variant="secondary"
        icon={<Plus className="size-4" />}
        onClick={add}
        disabled={disabled || !canAdd}
      >
        {addLabel}
      </Button>
    </div>
  )
}
