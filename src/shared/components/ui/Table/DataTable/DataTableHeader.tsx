import { flexRender, type Header, type HeaderGroup, type Table } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { ColumnFilterCell } from './ColumnFilters'

type DataTableHeaderProps<TData> = {
  table: Table<TData>
  headerGroups: HeaderGroup<TData>[]
  filterHeaders: Header<TData, unknown>[]
  showFilterRow: boolean
  stickyHeader: boolean
  resizable: boolean
}

export function DataTableHeader<TData>({
  headerGroups,
  filterHeaders,
  showFilterRow,
  stickyHeader,
  resizable,
}: DataTableHeaderProps<TData>) {
  const cellStyle = (header: Header<TData, unknown>) => {
    if (!resizable) return { width: header.column.columnDef.size }
    const pinned = header.column.getIsPinned()
    return {
      width: header.getSize(),
      left: pinned === 'left' ? header.column.getStart('left') : undefined,
      right: pinned === 'right' ? header.column.getAfter('right') : undefined,
    }
  }

  return (
    <thead className={cn('bg-surface-2', stickyHeader && 'sticky top-0', stickyHeader && (resizable ? 'z-20' : 'z-10'))}>
      {headerGroups.map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            const pinned = resizable ? header.column.getIsPinned() : false
            return (
              <th
                key={header.id}
                style={cellStyle(header)}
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

                {resizable && header.column.getCanResize() ? (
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
            const pinned = resizable ? header.column.getIsPinned() : false
            return (
              <th
                key={`filter-${header.id}`}
                style={cellStyle(header)}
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
  )
}
