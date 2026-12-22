import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ExpandedState,
  type FilterFn,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Updater,
  type VisibilityState,
} from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Rows3,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'
import { Dropdown, DropdownItem } from '@/shared/components/ui/Dropdown/Dropdown'
import { Skeleton } from '@/shared/components/ui/Skeleton/Skeleton'
import { cn } from '@/shared/lib/cn'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    filter?: TableFilterType
    filterOptions?: TableFilterOption[]
    filterPlaceholder?: string
  }
}

export type TableFilterType = 'text' | 'select' | 'date'

export type TableFilterOption = { label: string; value: string }

type TableColumnMeta = {
  filter?: TableFilterType
  filterOptions?: TableFilterOption[]
  filterPlaceholder?: string
}

export type TableViewState = {
  pageIndex: number
  pageSize: number
  sorting: SortingState
  columnFilters: ColumnFiltersState
  globalFilter: string
}

type Density = 'compact' | 'normal' | 'comfortable'

type PersistedTableState = {
  columnVisibility?: VisibilityState
  sorting?: SortingState
  columnFilters?: ColumnFiltersState
  pageSize?: number
  globalFilter?: string
  density?: Density
}

type DataTableProProps<TData> = {
  data: TData[]
  columns: ColumnDef<TData, any>[]
  getRowId?: (row: TData) => string
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  title?: ReactNode
  toolbar?: ReactNode
  bulkActions?: ReactNode
  searchPlaceholder?: string
  columnsLabel?: string
  densityLabel?: string
  emptyLabel?: ReactNode
  selectedLabel?: (count: number) => string
  clearSelectionLabel?: string
  pageLabel?: (page: number, total: number) => string
  rowsLabel?: (from: number, to: number, total: number) => string
  enableSelection?: boolean
  onSelectionChange?: (rows: TData[]) => void
  enableExpansion?: boolean
  renderSubRow?: (row: Row<TData>) => ReactNode
  rowActions?: (row: Row<TData>) => ReactNode
  onRowClick?: (row: TData) => void
  pageSizeOptions?: number[]
  allRowsLabel?: string
  pageSize?: number
  storageKey?: string
  className?: string
  enableColumnFilters?: boolean
  manual?: boolean
  rowCount?: number
  viewState?: TableViewState
  onViewStateChange?: (next: TableViewState) => void
}

const densityPadding: Record<Density, string> = {
  compact: 'py-1.5',
  normal: 'py-2.5',
  comfortable: 'py-4',
}

const densityLabels: Record<Density, string> = {
  compact: 'مضغوط',
  normal: 'عادي',
  comfortable: 'واسع',
}

const skeletonWidths = ['w-24', 'w-32', 'w-20', 'w-3/4', 'w-16']

/** Reads the yyyy-mm-dd part of a cell value so a date filter can match it. */
function toDatePart(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  if (value instanceof Date) {
    const month = `${value.getMonth() + 1}`.padStart(2, '0')
    const day = `${value.getDate()}`.padStart(2, '0')
    return `${value.getFullYear()}-${month}-${day}`
  }
  const match = String(value).match(/\d{4}-\d{2}-\d{2}/)
  return match ? match[0] : null
}

const dateEqualsFilter: FilterFn<any> = (row, columnId, filterValue) => {
  if (!filterValue) return true
  return toDatePart(row.getValue(columnId)) === String(filterValue)
}

/** Fills in a sensible filter function for the filter type the column declares. */
function withFilterDefaults<TData>(columns: ColumnDef<TData, any>[]): ColumnDef<TData, any>[] {
  return columns.map((column) => {
    const filter = (column.meta as TableColumnMeta | undefined)?.filter
    if (!filter || column.filterFn) return column
    if (filter === 'date') return { ...column, filterFn: dateEqualsFilter }
    if (filter === 'select') return { ...column, filterFn: 'equalsString' }
    return column
  })
}

function columnLabel<TData, TValue>(column: Column<TData, TValue>): string {
  const header = column.columnDef.header
  return typeof header === 'string' ? header : column.id
}

function loadPersistedState(key?: string): PersistedTableState {
  if (!key || typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as PersistedTableState
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed
  } catch {
    return {}
  }
}

function savePersistedState(key: string | undefined, value: PersistedTableState) {
  if (!key || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // التخزين مقفول أو المساحة اتملت، بنكمل من غير حفظ
  }
}

function restoreSorting(value: unknown): SortingState {
  if (!Array.isArray(value)) return []
  return value
    .filter((entry): entry is { id: string; desc: boolean } => {
      return Boolean(entry) && typeof entry === 'object' && typeof (entry as { id?: unknown }).id === 'string'
    })
    .map((entry) => ({ id: entry.id, desc: Boolean(entry.desc) }))
}

function restoreFilters(value: unknown): ColumnFiltersState {
  if (!Array.isArray(value)) return []
  return value
    .filter((entry): entry is { id: string; value: unknown } => {
      return Boolean(entry) && typeof entry === 'object' && typeof (entry as { id?: unknown }).id === 'string'
    })
    .map((entry) => ({ id: entry.id, value: entry.value }))
}

function restoreVisibility(value: unknown): VisibilityState {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter(([, visible]) => typeof visible === 'boolean'),
  ) as VisibilityState
}

function restorePageSize(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined
}

function restoreDensity(value: unknown): Density {
  return value === 'compact' || value === 'comfortable' ? value : 'normal'
}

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

function ColumnFilterCell<TData, TValue>({ column }: { column: Column<TData, TValue> }) {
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

export function DataTablePro<TData>({
  data,
  columns,
  getRowId,
  loading = false,
  error = null,
  onRetry,
  title,
  toolbar,
  bulkActions,
  searchPlaceholder,
  columnsLabel,
  densityLabel,
  emptyLabel,
  selectedLabel,
  clearSelectionLabel,
  pageLabel,
  rowsLabel,
  enableSelection = false,
  onSelectionChange,
  enableExpansion = false,
  renderSubRow,
  rowActions,
  onRowClick,
  pageSizeOptions = [10, 20, 50, 100],
  allRowsLabel,
  pageSize = 10,
  storageKey,
  className,
  enableColumnFilters = true,
  manual = false,
  rowCount,
  viewState,
  onViewStateChange,
}: DataTableProProps<TData>) {
  const controlled = manual ? viewState : undefined
  const [persisted] = useState(() => loadPersistedState(storageKey))

  const [sorting, setSorting] = useState<SortingState>(() => controlled?.sorting ?? restoreSorting(persisted.sorting))
  const [globalFilter, setGlobalFilter] = useState<string>(
    () => controlled?.globalFilter ?? (manual ? '' : persisted.globalFilter ?? ''),
  )
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(
    () => controlled?.columnFilters ?? (manual ? [] : restoreFilters(persisted.columnFilters)),
  )
  const [pagination, setPagination] = useState<PaginationState>(() => ({
    pageIndex: controlled?.pageIndex ?? 0,
    pageSize: controlled?.pageSize ?? restorePageSize(persisted.pageSize) ?? pageSize,
  }))
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(() =>
    restoreVisibility(persisted.columnVisibility),
  )
  const [density, setDensity] = useState<Density>(() => restoreDensity(persisted.density))
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({ left: [], right: [] })

  const emitRef = useRef(onViewStateChange)
  emitRef.current = onViewStateChange

  const viewStateKey = controlled ? JSON.stringify(controlled) : ''

  useEffect(() => {
    if (!controlled) return
    setSorting(restoreSorting(controlled.sorting))
    setColumnFilters(restoreFilters(controlled.columnFilters))
    setGlobalFilter(controlled.globalFilter ?? '')
    setPagination({ pageIndex: controlled.pageIndex, pageSize: controlled.pageSize })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewStateKey])

  const emitView = (patch: Partial<TableViewState>) => {
    if (!manual) return
    emitRef.current?.({
      pageIndex: patch.pageIndex ?? pagination.pageIndex,
      pageSize: patch.pageSize ?? pagination.pageSize,
      sorting: patch.sorting ?? sorting,
      columnFilters: patch.columnFilters ?? columnFilters,
      globalFilter: patch.globalFilter ?? globalFilter,
    })
  }

  const handleSortingChange = (updater: Updater<SortingState>) => {
    const next = typeof updater === 'function' ? updater(sorting) : updater
    setSorting(next)
    if (manual) {
      setPagination((previous) => ({ ...previous, pageIndex: 0 }))
      emitView({ sorting: next, pageIndex: 0 })
    }
  }

  const handleColumnFiltersChange = (updater: Updater<ColumnFiltersState>) => {
    const next = typeof updater === 'function' ? updater(columnFilters) : updater
    setColumnFilters(next)
    if (manual) {
      setPagination((previous) => ({ ...previous, pageIndex: 0 }))
      emitView({ columnFilters: next, pageIndex: 0 })
    }
  }

  const handleGlobalFilterChange = (updater: Updater<string>) => {
    const next = typeof updater === 'function' ? updater(globalFilter) : updater
    setGlobalFilter(next)
    if (manual) {
      setPagination((previous) => ({ ...previous, pageIndex: 0 }))
      emitView({ globalFilter: next, pageIndex: 0 })
    }
  }

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater
    setPagination(next)
    emitView({ pageIndex: next.pageIndex, pageSize: next.pageSize })
  }

  const preparedColumns = useMemo(() => withFilterDefaults(columns), [columns])

  const selectionColumn: ColumnDef<TData, any> = {
    id: 'select',
    size: 36,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    header: ({ table }) => (
      <input
        type="checkbox"
        aria-label="select all"
        className="size-4 cursor-pointer accent-brand"
        checked={table.getIsAllPageRowsSelected()}
        ref={(el) => {
          if (el) el.indeterminate = table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
        }}
        onChange={table.getToggleAllPageRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        aria-label="select row"
        className="size-4 cursor-pointer accent-brand"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
  }

  const expandColumn: ColumnDef<TData, any> = {
    id: 'expand',
    size: 32,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    header: () => null,
    cell: ({ row }) =>
      row.getCanExpand() ? (
        <button
          type="button"
          onClick={row.getToggleExpandedHandler()}
          aria-label="expand"
          className="grid size-6 cursor-pointer place-items-center rounded text-muted hover:bg-surface-2 hover:text-ink"
        >
          <ChevronDown
            className={cn('size-4 transition-transform rtl:-scale-x-100', row.getIsExpanded() && 'rotate-180')}
          />
        </button>
      ) : null,
  }

  const actionsColumn: ColumnDef<TData, any> = {
    id: 'actions',
    size: 48,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    header: () => null,
    cell: ({ row }) => rowActions?.(row),
  }

  const allColumns = [
    ...(enableExpansion ? [expandColumn] : []),
    ...(enableSelection ? [selectionColumn] : []),
    ...preparedColumns,
    ...(rowActions ? [actionsColumn] : []),
  ]

  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    getRowCanExpand: enableExpansion ? () => true : undefined,
    state: {
      sorting,
      globalFilter,
      columnFilters,
      pagination,
      rowSelection,
      expanded,
      columnVisibility,
      columnPinning,
    },
    onSortingChange: handleSortingChange,
    onGlobalFilterChange: handleGlobalFilterChange,
    onColumnFiltersChange: handleColumnFiltersChange,
    onPaginationChange: handlePaginationChange,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: setExpanded,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    manualPagination: manual,
    manualSorting: manual,
    manualFiltering: manual,
    pageCount: manual ? Math.max(1, Math.ceil((rowCount ?? data.length) / pagination.pageSize)) : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: manual ? undefined : getSortedRowModel(),
    getFilteredRowModel: manual ? undefined : getFilteredRowModel(),
    getPaginationRowModel: manual ? undefined : getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    enableColumnResizing: true,
    columnResizeMode: 'onChange',
  })

  useEffect(() => {
    onSelectionChange?.(table.getSelectedRowModel().rows.map((row) => row.original))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowSelection])

  useEffect(() => {
    savePersistedState(
      storageKey,
      manual
        ? { columnVisibility, sorting, pageSize: pagination.pageSize, density }
        : {
            columnVisibility,
            sorting,
            pageSize: pagination.pageSize,
            globalFilter,
            columnFilters,
            density,
          },
    )
  }, [storageKey, manual, columnVisibility, sorting, pagination.pageSize, globalFilter, columnFilters, density])

  const rows = table.getRowModel().rows
  const pageIndex = pagination.pageIndex
  const currentPageSize = pagination.pageSize
  const totalPages = Math.max(table.getPageCount(), 1)
  const totalRows = manual ? rowCount ?? data.length : table.getFilteredRowModel().rows.length
  const firstRow = rows.length === 0 ? 0 : pageIndex * currentPageSize + 1
  const lastRow = pageIndex * currentPageSize + rows.length
  const selectedCount = Object.keys(rowSelection).filter((key) => rowSelection[key]).length
  const hideableColumns = table.getAllLeafColumns().filter((column) => column.getCanHide())
  const pad = densityPadding[density]
  const headerGroups = table.getHeaderGroups()
  const filterHeaders = headerGroups[0]?.headers ?? []
  const showFilterRow =
    enableColumnFilters &&
    table.getVisibleLeafColumns().some((column) => Boolean((column.columnDef.meta as TableColumnMeta)?.filter))
  const hasActiveFilters = columnFilters.length > 0 || globalFilter.trim().length > 0
  const columnCount = table.getVisibleLeafColumns().length

  const changePageSize = (size: number) => {
    setPagination({ pageIndex: 0, pageSize: size })
    emitView({ pageIndex: 0, pageSize: size })
  }

  const clearFilters = () => {
    setColumnFilters([])
    setGlobalFilter('')
    setPagination((previous) => ({ ...previous, pageIndex: 0 }))
    if (manual) emitView({ columnFilters: [], globalFilter: '', pageIndex: 0 })
  }

  const hasFooter = table
    .getFooterGroups()
    .some((group) => group.headers.some((header) => header.column.columnDef.footer))

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-line bg-surface', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3">
        <div className="flex items-center gap-2">
          {title ? <h3 className="text-sm font-semibold text-ink">{title}</h3> : null}
          {toolbar}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          {searchPlaceholder ? (
            <input
              value={globalFilter}
              onChange={(event) => handleGlobalFilterChange(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full max-w-56 rounded-lg border border-line bg-surface-2 px-3 text-sm text-ink placeholder:text-muted focus:border-brand/40 focus:outline-none"
            />
          ) : null}

          {hasActiveFilters ? (
            <Button size="sm" variant="ghost" onClick={clearFilters} icon={<X className="size-4" />}>
              مسح الفلاتر
            </Button>
          ) : null}

          <Dropdown
            trigger={({ toggle }) => (
              <Button size="sm" variant="secondary" onClick={toggle} icon={<Rows3 className="size-4" />}>
                {densityLabel}
              </Button>
            )}
          >
            {(['compact', 'normal', 'comfortable'] as Density[]).map((option) => (
              <DropdownItem key={option} onClick={() => setDensity(option)}>
                <span className={cn(option === density && 'font-semibold text-brand')}>
                  {densityLabels[option]}
                </span>
              </DropdownItem>
            ))}
          </Dropdown>

          <Dropdown
            trigger={({ toggle }) => (
              <Button size="sm" variant="secondary" onClick={toggle}>
                {currentPageSize >= totalRows && totalRows > 0 && allRowsLabel ? allRowsLabel : currentPageSize}
              </Button>
            )}
          >
            {pageSizeOptions.map((option) => (
              <DropdownItem key={option} onClick={() => changePageSize(option)}>
                <span className={cn(option === currentPageSize && 'font-semibold text-brand')}>{option}</span>
              </DropdownItem>
            ))}
            {allRowsLabel ? (
              <DropdownItem onClick={() => changePageSize(Math.max(totalRows, 1))}>{allRowsLabel}</DropdownItem>
            ) : null}
          </Dropdown>

          {hideableColumns.length > 0 ? (
            <Dropdown
              trigger={({ toggle }) => (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={toggle}
                  icon={<SlidersHorizontal className="size-4" />}
                >
                  {columnsLabel}
                </Button>
              )}
            >
              {hideableColumns.map((column) => (
                <DropdownItem
                  key={column.id}
                  keepOpen
                  onClick={() => column.toggleVisibility(!column.getIsVisible())}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      readOnly
                      checked={column.getIsVisible()}
                      className="size-4 accent-brand"
                    />
                    {typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id}
                  </span>
                </DropdownItem>
              ))}
            </Dropdown>
          ) : null}
        </div>
      </div>

      {enableSelection && selectedCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-brand/5 px-3 py-2">
          <span className="text-xs font-semibold text-brand">
            {selectedLabel ? selectedLabel(selectedCount) : selectedCount}
          </span>
          <div className="flex items-center gap-1">
            {bulkActions}
            <Button size="sm" variant="ghost" onClick={() => table.resetRowSelection()}>
              {clearSelectionLabel}
            </Button>
          </div>
        </div>
      ) : null}

      <div className="overflow-auto">
        <table className="w-full border-collapse" style={{ minWidth: table.getTotalSize() }}>
          <thead className="sticky top-0 z-20 bg-surface-2">
            {headerGroups.map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const pinned = header.column.getIsPinned()
                  return (
                    <th
                      key={header.id}
                      style={{
                        width: header.getSize(),
                        left: pinned === 'left' ? header.column.getStart('left') : undefined,
                        right: pinned === 'right' ? header.column.getAfter('right') : undefined,
                      }}
                      className={cn(
                        'relative whitespace-nowrap border-b border-line px-3 py-2.5 text-start text-[12px] font-semibold text-muted',
                        pinned && 'sticky z-30 bg-surface-2',
                      )}
                    >
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getIsSorted() === 'asc' ? (
                            <ArrowUp className="size-3" />
                          ) : header.column.getIsSorted() === 'desc' ? (
                            <ArrowDown className="size-3" />
                          ) : (
                            <ChevronsUpDown className="size-3 opacity-40" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}

                      {header.column.getCanResize() ? (
                        <span
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          className="absolute inset-y-0 end-0 w-1 cursor-col-resize touch-none select-none hover:bg-brand/40"
                        />
                      ) : null}
                    </th>
                  )
                })}
              </tr>
            ))}

            {showFilterRow ? (
              <tr>
                {filterHeaders.map((header) => {
                  const pinned = header.column.getIsPinned()
                  return (
                    <th
                      key={`filter-${header.id}`}
                      style={{
                        width: header.getSize(),
                        left: pinned === 'left' ? header.column.getStart('left') : undefined,
                        right: pinned === 'right' ? header.column.getAfter('right') : undefined,
                      }}
                      className={cn(
                        'border-b border-line px-2 pb-2 pt-0 text-start font-normal',
                        pinned && 'sticky z-30 bg-surface-2',
                      )}
                    >
                      {header.isPlaceholder ? null : <ColumnFilterCell column={header.column} />}
                    </th>
                  )
                })}
              </tr>
            ) : null}
          </thead>

          <tbody>
            {error ? (
              <tr>
                <td colSpan={columnCount} className="px-3 py-12">
                  <div className="sticky start-0 mx-auto flex w-max max-w-full flex-col items-center justify-center gap-3 text-center max-sm:mx-0 max-sm:items-start max-sm:text-start">
                    <p className="text-[13px] text-ink">{error}</p>
                    <Button size="sm" variant="secondary" onClick={onRetry}>
                      حاول تاني
                    </Button>
                  </div>
                </td>
              </tr>
            ) : loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="border-b border-line">
                  {table.getVisibleLeafColumns().map((column, columnIndex) => (
                    <td key={column.id} className={cn('px-3', pad)}>
                      <Skeleton className={cn('h-4', skeletonWidths[columnIndex % skeletonWidths.length])} />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount} className="px-3 py-12 text-[13px] text-muted">
                  <div className="sticky start-0 mx-auto w-max max-w-full text-center max-sm:mx-0 max-sm:text-start">{emptyLabel}</div>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <RowGroup key={row.id}>
                  <tr
                    data-state={row.getIsSelected() ? 'selected' : undefined}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn(
                      'border-b border-line transition-colors hover:bg-surface-2/60 data-[state=selected]:bg-brand/5',
                      onRowClick && 'cursor-pointer',
                    )}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const pinned = cell.column.getIsPinned()
                      return (
                        <td
                          key={cell.id}
                          style={{
                            width: cell.column.getSize(),
                            left: pinned === 'left' ? cell.column.getStart('left') : undefined,
                            right: pinned === 'right' ? cell.column.getAfter('right') : undefined,
                          }}
                          className={cn('px-3 text-[13px] text-ink', pad, pinned && 'sticky z-10 bg-surface')}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      )
                    })}
                  </tr>

                  {row.getIsExpanded() && renderSubRow ? (
                    <tr className="border-b border-line bg-surface-2/40">
                      <td colSpan={row.getVisibleCells().length} className="px-4 py-4">
                        {renderSubRow(row)}
                      </td>
                    </tr>
                  ) : null}
                </RowGroup>
              ))
            )}
          </tbody>

          {hasFooter ? (
            <tfoot className="bg-surface-2">
              {table.getFooterGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => (
                    <td
                      key={header.id}
                      className="border-t border-line px-3 py-2.5 text-[12px] font-semibold text-ink"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.footer, header.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tfoot>
          ) : null}
        </table>
      </div>

      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          {rowsLabel ? rowsLabel(firstRow, lastRow, totalRows) : `${firstRow}-${lastRow} / ${totalRows}`}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => table.previousPage()}
              disabled={loading || !table.getCanPreviousPage()}
              aria-label="previous"
            >
              <ChevronLeft className="size-4 rtl:-scale-x-100" />
            </Button>

            <span className="min-w-20 text-center text-xs text-muted">
              {pageLabel ? pageLabel(pageIndex + 1, totalPages) : `${pageIndex + 1} / ${totalPages}`}
            </span>

            <Button
              size="sm"
              variant="secondary"
              onClick={() => table.nextPage()}
              disabled={loading || !table.getCanNextPage()}
              aria-label="next"
            >
              <ChevronRight className="size-4 rtl:-scale-x-100" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function RowGroup({ children }: { children: ReactNode }) {
  return <>{children}</>
}
