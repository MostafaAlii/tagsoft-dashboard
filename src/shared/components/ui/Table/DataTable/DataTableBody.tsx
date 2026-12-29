import { Fragment, type ReactNode } from 'react'
import { flexRender, type Row, type Table } from '@tanstack/react-table'
import { Button } from '@/shared/components/ui/Button/Button'
import { Skeleton } from '@/shared/components/ui/Skeleton/Skeleton'
import { cn } from '@/shared/lib/cn'

const skeletonWidths = ['w-24', 'w-32', 'w-20', 'w-3/4', 'w-16']

type DataTableBodyProps<TData> = {
  table: Table<TData>
  rows: Row<TData>[]
  columnCount: number
  cellPadding: string
  loading: boolean
  error?: string | null
  onRetry?: () => void
  emptyLabel?: ReactNode
  onRowClick?: (row: TData) => void
  renderSubRow?: (row: Row<TData>) => ReactNode
  resizable: boolean
}

export function DataTableBody<TData>({
  table,
  rows,
  columnCount,
  cellPadding,
  loading,
  error,
  onRetry,
  emptyLabel,
  onRowClick,
  renderSubRow,
  resizable,
}: DataTableBodyProps<TData>) {
  return (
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
              <td key={column.id} className={cn('px-3', cellPadding)}>
                <Skeleton className={cn('h-4', skeletonWidths[columnIndex % skeletonWidths.length])} />
              </td>
            ))}
          </tr>
        ))
      ) : rows.length === 0 ? (
        <tr>
          <td colSpan={columnCount} className="px-3 py-12 text-[13px] text-muted">
            <div className="sticky start-0 mx-auto w-max max-w-full text-center max-sm:mx-0 max-sm:text-start">
              {emptyLabel}
            </div>
          </td>
        </tr>
      ) : (
        rows.map((row) => (
          <Fragment key={row.id}>
            <tr
              data-state={row.getIsSelected() ? 'selected' : undefined}
              onClick={onRowClick ? () => onRowClick(row.original) : undefined}
              className={cn(
                'border-b border-line transition-colors last:border-0 hover:bg-surface-2/60 data-[state=selected]:bg-brand/5',
                onRowClick && 'cursor-pointer',
              )}
            >
              {row.getVisibleCells().map((cell) => {
                const pinned = resizable ? cell.column.getIsPinned() : false
                return (
                  <td
                    key={cell.id}
                    style={
                      resizable
                        ? {
                            width: cell.column.getSize(),
                            left: pinned === 'left' ? cell.column.getStart('left') : undefined,
                            right: pinned === 'right' ? cell.column.getAfter('right') : undefined,
                          }
                        : undefined
                    }
                    className={cn('px-3 text-[13px] text-ink', cellPadding, pinned && 'sticky z-10 bg-surface')}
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
          </Fragment>
        ))
      )}
    </tbody>
  )
}

export function DataTableTotals<TData>({ table }: { table: Table<TData> }) {
  return (
    <tfoot className="bg-surface-2">
      {table.getFooterGroups().map((group) => (
        <tr key={group.id}>
          {group.headers.map((header) => (
            <td key={header.id} className="border-t border-line px-3 py-2.5 text-[12px] font-semibold text-ink">
              {header.isPlaceholder ? null : flexRender(header.column.columnDef.footer, header.getContext())}
            </td>
          ))}
        </tr>
      ))}
    </tfoot>
  )
}
