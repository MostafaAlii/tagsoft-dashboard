import { useState } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Dropdown } from '@/shared/components/ui/Dropdown/Dropdown'

export type SelectOption = {
  value: string
  label: string
}

type MultiSelectProps = {
  options: SelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  emptyLabel?: string
  invalid?: boolean
  disabled?: boolean
  id?: string
  className?: string
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder,
  searchable = true,
  searchPlaceholder,
  emptyLabel,
  invalid,
  disabled,
  id,
  className,
}: MultiSelectProps) {
  const [query, setQuery] = useState('')

  const selected = options.filter((option) => value.includes(option.value))
  const term = query.trim().toLowerCase()
  const filtered = term
    ? options.filter((option) => option.label.toLowerCase().includes(term))
    : options

  const toggleValue = (optionValue: string) => {
    onChange(
      value.includes(optionValue)
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue],
    )
  }

  return (
    <Dropdown
      align="start"
      matchTriggerWidth
      trigger={({ toggle }) => (
        <div
          id={id}
          role="combobox"
          aria-expanded={false}
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && toggle()}
          onKeyDown={(e) => {
            if (disabled) return
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              toggle()
            }
          }}
          className={cn(
            'flex min-h-10 w-full cursor-pointer flex-wrap items-center gap-1.5 rounded-xl border bg-surface px-2.5 py-1.5 text-sm text-ink transition focus:ring-2 focus:ring-brand/20 focus:outline-none',
            invalid ? 'border-red-500' : 'border-line',
            disabled && 'cursor-not-allowed opacity-60',
            className,
          )}
        >
          {selected.length === 0 ? (
            <span className="text-muted">{placeholder}</span>
          ) : (
            selected.map((option) => (
              <span
                key={option.value}
                className="flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[12px]"
              >
                {option.label}
                <span
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleValue(option.value)
                  }}
                  className="cursor-pointer text-muted transition hover:text-ink"
                >
                  <X className="size-3" />
                </span>
              </span>
            ))
          )}
          <ChevronDown className="ms-auto size-4 shrink-0 text-muted" />
        </div>
      )}
    >
      {searchable ? (
        <div className="border-b border-line p-2">
          <div className="relative">
            <Search className="pointer-events-none absolute inset-y-0 start-2.5 my-auto size-3.5 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full rounded-lg border border-line bg-surface ps-8 pe-2 text-sm text-ink outline-none transition focus:border-brand"
            />
          </div>
        </div>
      ) : null}

      <div className="max-h-64 overflow-y-auto p-1">
        {filtered.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-muted">{emptyLabel}</p>
        ) : (
          filtered.map((option) => {
            const active = value.includes(option.value)
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleValue(option.value)}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-start text-sm transition',
                  active
                    ? 'bg-brand/10 font-semibold text-brand'
                    : 'text-muted hover:bg-surface-2 hover:text-ink',
                )}
              >
                <span
                  className={cn(
                    'grid size-4 shrink-0 place-items-center rounded border',
                    active ? 'border-brand-solid bg-brand-solid text-white' : 'border-line',
                  )}
                >
                  {active ? <span className="text-[10px] leading-none">✓</span> : null}
                </span>
                <span className="truncate">{option.label}</span>
              </button>
            )
          })
        )}
      </div>
    </Dropdown>
  )
}