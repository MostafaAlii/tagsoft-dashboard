import { useEffect, useRef, useState } from 'react'
import type { Column } from '@tanstack/react-table'
import { ChevronDown } from 'lucide-react'
import { Dropdown, DropdownItem } from '@/shared/components/ui/Dropdown/Dropdown'
import { cn } from '@/shared/lib/cn'
import type { TableColumnMeta, TableFilterOption } from './types'
import { columnLabel } from './utils'
function TextFilterCell({
  value,
  label,
  placeholder,
  onChange,
}: {
  value: unknown
  label: string
  placeholder?: string
  onChange: (value: string) => void
}) {
  const external = typeof value === 'string' ? value : ''
  const [draft, setDraft] = useState(external)
  const committed = useRef(external)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    if (external !== committed.current) {
      committed.current = external
      setDraft(external)
    }
  }, [external])

  useEffect(() => {
    if (draft === committed.current) return
    const timer = window.setTimeout(() => {
      committed.current = draft
      onChangeRef.current(draft)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [draft])

  return (
    <input
      type="text"
      value={draft}
      aria-label={label}
      placeholder={placeholder}
      onChange={(event) => setDraft(event.target.value)}
      className="h-8 w-full min-w-0 rounded-md border border-line bg-surface px-2 text-xs text-ink placeholder:text-muted focus:border-brand/40 focus:outline-none"
    />
  )
}

function SelectFilterCell({
  value,
  label,
  options,
  placeholder,
  onChange,
}: {
  value: unknown
  label: string
  options: TableFilterOption[]
  placeholder?: string
  onChange: (value: string) => void
}) {
  const current = typeof value === 'string' ? value : ''
  const chosen = options.find((option) => option.value === current)

  return (
    <Dropdown
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-label={label}
          className="flex h-8 w-full min-w-0 cursor-pointer items-center justify-between gap-1 rounded-md border border-line bg-surface px-2 text-xs text-ink"
        >
          <span className={cn('truncate', !chosen && 'text-muted')}>{chosen ? chosen.label : placeholder ?? 'الكل'}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted" />
        </button>
      )}
    >
      <DropdownItem onClick={() => onChange('')}>
        <span className={cn(!current && 'font-semibold text-brand')}>الكل</span>
      </DropdownItem>
      {options.map((option) => (
        <DropdownItem key={option.value} onClick={() => onChange(option.value)}>
          <span className={cn(option.value === current && 'font-semibold text-brand')}>{option.label}</span>
        </DropdownItem>
      ))}
    </Dropdown>
  )
}

function DateFilterCell({
  value,
  label,
  onChange,
}: {
  value: unknown
  label: string
  onChange: (value: string) => void
}) {
  return (
    <input
      type="date"
      value={typeof value === 'string' ? value : ''}
      aria-label={label}
      onChange={(event) => onChange(event.target.value)}
      className="h-8 w-full min-w-0 rounded-md border border-line bg-surface px-2 text-xs text-ink focus:border-brand/40 focus:outline-none"
    />
  )
}

export function ColumnFilterCell<TData, TValue>({ column }: { column: Column<TData, TValue> }) {
  const meta = column.columnDef.meta as TableColumnMeta | undefined
  const filter = meta?.filter
  const value = column.getFilterValue()
  const label = columnLabel(column)

  if (!filter) return null

  if (filter === 'select') {
    return (
      <SelectFilterCell
        value={value}
        label={label}
        options={meta?.filterOptions ?? []}
        placeholder={meta?.filterPlaceholder}
        onChange={(next) => column.setFilterValue(next || undefined)}
      />
    )
  }

  if (filter === 'date') {
    return <DateFilterCell value={value} label={label} onChange={(next) => column.setFilterValue(next || undefined)} />
  }

  return (
    <TextFilterCell
      value={value}
      label={label}
      placeholder={meta?.filterPlaceholder}
      onChange={(next) => column.setFilterValue(next || undefined)}
    />
  )
}
