import { useEffect, useState, type ReactNode } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnPinningState,
  type ExpandedState,
  type Row,
  type RowSelectionState,
  type SortingState,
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
} from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'
import { Dropdown, DropdownItem } from '@/shared/components/ui/Dropdown/Dropdown'
import { Skeleton } from '@/shared/components/ui/Skeleton/Skeleton'
import { cn } from '@/shared/lib/cn'

type Density = 'compact' | 'normal' | 'comfortable'

type DataTableProProps<TData> = {
  data: TData[]
  columns: ColumnDef<TData, any>[]
  getRowId?: (row: TData) => string
  loading?: boolean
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

export function DataTablePro<TData>({
  data,
  columns,
  getRowId,
  loading = false,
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
}: DataTableProProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [expanded, setExpanded] = useState<ExpandedState>({})
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({ left: [], right: [] })
  const [density, setDensity] = useState<Density>('normal')
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  useEffect(() => {
    if (!storageKey) return
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (!raw) return
      const saved = JSON.parse(raw) as { visibility?: VisibilityState; density?: Density }
      if (saved.visibility) setColumnVisibility(saved.visibility)
      if (saved.density) setDensity(saved.density)
    } catch {
      // لو التخزين مقفول، بنكمل عادي
    }
  }, [storageKey])

  useEffect(() => {
    if (!storageKey) return
    window.localStorage.setItem(storageKey, JSON.stringify({ visibility: columnVisibility, density }))
  }, [storageKey, columnVisibility, density])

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
    ...columns,
    ...(rowActions ? [actionsColumn] : []),
  ]

  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    getRowCanExpand: enableExpansion ? () => true : undefined,
    state: { sorting, globalFilter, rowSelection, expanded, columnVisibility, columnPinning },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: setExpanded,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    enableColumnResizing: true,
    columnResizeMode: 'onChange',
    initialState: { pagination: { pageSize } },
  })

  useEffect(() => {
    onSelectionChange?.(table.getSelectedRowModel().rows.map((row) => row.original))
  }, [rowSelection])

  const rows = table.getRowModel().rows
  const pageIndex = table.getState().pagination.pageIndex
  const currentPageSize = table.getState().pagination.pageSize
  const totalPages = Math.max(table.getPageCount(), 1)
  const totalRows = table.getFilteredRowModel().rows.length
  const firstRow = rows.length === 0 ? 0 : pageIndex * currentPageSize + 1
  const lastRow = pageIndex * currentPageSize + rows.length
  const selectedCount = Object.keys(rowSelection).filter((key) => rowSelection[key]).length
  const hideableColumns = table.getAllLeafColumns().filter((column) => column.getCanHide())
  const pad = densityPadding[density]
  const changePageSize = (size: number) => {
    table.setPageSize(size)
    table.setPageIndex(0)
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
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full max-w-56 rounded-lg border border-line bg-surface-2 px-3 text-sm text-ink placeholder:text-muted focus:border-brand/40 focus:outline-none"
            />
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
            {table.getHeaderGroups().map((headerGroup) => (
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
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="border-b border-line">
                  {table.getVisibleLeafColumns().map((column) => (
                    <td key={column.id} className={cn('px-3', pad)}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={table.getVisibleLeafColumns().length}
                  className="px-3 py-12 text-center text-[13px] text-muted"
                >
                  {emptyLabel}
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
              disabled={!table.getCanPreviousPage()}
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
              disabled={!table.getCanNextPage()}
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
