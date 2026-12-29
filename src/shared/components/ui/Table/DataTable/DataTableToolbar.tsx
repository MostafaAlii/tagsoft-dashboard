import type { ReactNode } from 'react'
import type { Column } from '@tanstack/react-table'
import { Rows3, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'
import { Dropdown, DropdownItem } from '@/shared/components/ui/Dropdown/Dropdown'
import { cn } from '@/shared/lib/cn'
import type { TableDensity } from './types'

const densityLabels: Record<TableDensity, string> = {
  compact: 'مضغوط',
  normal: 'عادي',
  comfortable: 'واسع',
}

const densityOptions: TableDensity[] = ['compact', 'normal', 'comfortable']

type DataTableToolbarProps<TData> = {
  title?: ReactNode
  toolbar?: ReactNode
  searchPlaceholder?: string
  globalFilter: string
  onGlobalFilterChange: (value: string) => void
  hasActiveFilters: boolean
  onClearFilters: () => void
  pageSize: number
  totalRows: number
  pageSizeOptions: number[]
  allRowsLabel?: string
  onChangePageSize: (size: number) => void
  columnsLabel?: string
  hideableColumns: Column<TData, any>[]
  densityLabel?: string
  density: TableDensity
  onChangeDensity: (density: TableDensity) => void
}

export function DataTableToolbar<TData>({
  title,
  toolbar,
  searchPlaceholder,
  globalFilter,
  onGlobalFilterChange,
  hasActiveFilters,
  onClearFilters,
  pageSize,
  totalRows,
  pageSizeOptions,
  allRowsLabel,
  onChangePageSize,
  columnsLabel,
  hideableColumns,
  densityLabel,
  density,
  onChangeDensity,
}: DataTableToolbarProps<TData>) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3">
      <div className="flex items-center gap-2">
        {title ? <h3 className="text-sm font-semibold text-ink">{title}</h3> : null}
        {toolbar}
      </div>

      <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
        {searchPlaceholder ? (
          <input
            value={globalFilter}
            onChange={(event) => onGlobalFilterChange(event.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 w-full max-w-64 rounded-lg border border-line bg-surface-2 px-3 text-sm text-ink placeholder:text-muted focus:border-brand/40 focus:outline-none"
          />
        ) : null}

        {hasActiveFilters ? (
          <Button size="sm" variant="ghost" onClick={onClearFilters} icon={<X className="size-4" />}>
            مسح الفلاتر
          </Button>
        ) : null}

        {densityLabel ? (
          <Dropdown
            trigger={({ toggle }) => (
              <Button size="sm" variant="secondary" onClick={toggle} icon={<Rows3 className="size-4" />}>
                {densityLabel}
              </Button>
            )}
          >
            {densityOptions.map((option) => (
              <DropdownItem key={option} onClick={() => onChangeDensity(option)}>
                <span className={cn(option === density && 'font-semibold text-brand')}>{densityLabels[option]}</span>
              </DropdownItem>
            ))}
          </Dropdown>
        ) : null}

        <Dropdown
          trigger={({ toggle }) => (
            <Button size="sm" variant="secondary" onClick={toggle}>
              {pageSize >= totalRows && totalRows > 0 && allRowsLabel ? allRowsLabel : pageSize}
            </Button>
          )}
        >
          {pageSizeOptions.map((option) => (
            <DropdownItem key={option} onClick={() => onChangePageSize(option)}>
              <span className={cn(option === pageSize && 'font-semibold text-brand')}>{option}</span>
            </DropdownItem>
          ))}
          {allRowsLabel ? (
            <DropdownItem onClick={() => onChangePageSize(Math.max(totalRows, 1))}>{allRowsLabel}</DropdownItem>
          ) : null}
        </Dropdown>

        {hideableColumns.length > 0 ? (
          <Dropdown
            trigger={({ toggle }) => (
              <Button size="sm" variant="secondary" onClick={toggle} icon={<SlidersHorizontal className="size-4" />}>
                {columnsLabel}
              </Button>
            )}
          >
            {hideableColumns.map((column) => (
              <DropdownItem key={column.id} keepOpen onClick={() => column.toggleVisibility(!column.getIsVisible())}>
                <span className="flex items-center gap-2">
                  <input type="checkbox" readOnly checked={column.getIsVisible()} className="size-4 accent-brand" />
                  {typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id}
                </span>
              </DropdownItem>
            ))}
          </Dropdown>
        ) : null}
      </div>
    </div>
  )
}

type DataTableSelectionBarProps = {
  count: number
  label?: (count: number) => string
  clearLabel?: string
  bulkActions?: ReactNode
  onClear: () => void
}

export function DataTableSelectionBar({ count, label, clearLabel, bulkActions, onClear }: DataTableSelectionBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-brand/5 px-3 py-2">
      <span className="text-xs font-semibold text-brand">{label ? label(count) : count}</span>
      <div className="flex items-center gap-1">
        {bulkActions}
        <Button size="sm" variant="ghost" onClick={onClear}>
          {clearLabel}
        </Button>
      </div>
    </div>
  )
}
