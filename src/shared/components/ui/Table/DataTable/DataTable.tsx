import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'
import { Dropdown, DropdownItem } from '@/shared/components/ui/Dropdown/Dropdown'
import { Skeleton } from '@/shared/components/ui/Skeleton/Skeleton'
import { cn } from '@/shared/lib/cn'

type DataTableProps<TData> = {
  data: TData[]
  columns: ColumnDef<TData, any>[]
  getRowId?: (row: TData) => string
  loading?: boolean
  title?: ReactNode
  toolbar?: ReactNode
  bulkActions?: ReactNode
  searchPlaceholder?: string
  columnsLabel?: string
  emptyLabel?: ReactNode
  selectedLabel?: (count: number) => string
  clearSelectionLabel?: string
  pageLabel?: (page: number, total: number) => string
  rowsLabel?: (from: number, to: number, total: number) => string
  pageSizeOptions?: number[]
  allRowsLabel?: string
  enableSelection?: boolean
  onSelectionChange?: (rows: TData[]) => void
  pageSize?: number
  stickyHeader?: boolean
  dense?: boolean
  className?: string
}

export function DataTable<TData>({
  data,
  columns,
  getRowId,
  loading = false,
  title,
  toolbar,
  bulkActions,
  searchPlaceholder,
  columnsLabel,
  emptyLabel,
  selectedLabel,
  clearSelectionLabel,
  pageLabel,
  rowsLabel,
  pageSizeOptions = [10, 20, 50, 100],
  allRowsLabel,
  enableSelection = false,
  onSelectionChange,
  pageSize = 10,
  stickyHeader = true,
  dense = false,
  className,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const selectionColumn: ColumnDef<TData, any> = {
    id: 'select',
    size: 36,
    enableSorting: false,
    enableHiding: false,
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

  const table = useReactTable({
    data,
    columns: enableSelection ? [selectionColumn, ...columns] : columns,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    state: { sorting, globalFilter, rowSelection },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  })

  const selectionRef = useRef(onSelectionChange)
  selectionRef.current = onSelectionChange

  useEffect(() => {
    selectionRef.current?.(table.getSelectedRowModel().rows.map((row) => row.original))
  }, [rowSelection])

  const rows = table.getRowModel().rows
  const pageIndex = table.getState().pagination.pageIndex
  const currentPageSize = table.getState().pagination.pageSize
  const totalPages = Math.max(table.getPageCount(), 1)
  const totalRows = table.getFilteredRowModel().rows.length
  const firstRow = rows.length === 0 ? 0 : pageIndex * currentPageSize + 1
  const lastRow = pageIndex * currentPageSize + rows.length
  const selectedCount = Object.keys(rowSelection).filter((key) => rowSelection[key]).length
  const cellPadding = dense ? 'py-1.5' : 'py-2.5'
  const hideableColumns = table.getAllLeafColumns().filter((column) => column.getCanHide())

  const changePageSize = (size: number) => {
    table.setPageSize(size)
    table.setPageIndex(0)
  }

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-line bg-surface', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3">
        <div className="flex items-center gap-2">
          {title ? <h3 className="text-sm font-semibold text-ink">{title}</h3> : null}
          {toolbar}
        </div>

        <div className="flex flex-1 items-center justify-end gap-2">
          {searchPlaceholder ? (
            <input
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full max-w-64 rounded-lg border border-line bg-surface-2 px-3 text-sm text-ink placeholder:text-muted focus:border-brand/40 focus:outline-none"
            />
          ) : null}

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
        <table className="w-full border-collapse">
          <thead className={cn('bg-surface-2', stickyHeader && 'sticky top-0 z-10')}>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    style={{ width: header.column.columnDef.size }}
                    className="whitespace-nowrap border-b border-line px-3 py-2.5 text-start text-[12px] font-semibold text-muted"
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
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="border-b border-line">
                  {table.getVisibleLeafColumns().map((column) => (
                    <td key={column.id} className={cn('px-3', cellPadding)}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={table.getVisibleLeafColumns().length} className="px-3 py-12 text-center text-[13px] text-muted">
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  data-state={row.getIsSelected() ? 'selected' : undefined}
                  className="border-b border-line transition-colors last:border-0 hover:bg-surface-2/60 data-[state=selected]:bg-brand/5"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className={cn('px-3 text-[13px] text-ink', cellPadding)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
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
