import { useMemo, type ReactNode } from 'react'
import type { ColumnDef, Row } from '@tanstack/react-table'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { withFilterDefaults } from './utils'

function selectionColumn<TData>(): ColumnDef<TData, any> {
  return {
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
}

function expandColumn<TData>(): ColumnDef<TData, any> {
  return {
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
}

function actionsColumn<TData>(rowActions: (row: Row<TData>) => ReactNode): ColumnDef<TData, any> {
  return {
    id: 'actions',
    size: 48,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    header: () => null,
    cell: ({ row }) => rowActions(row),
  }
}

type UseTableColumnsOptions<TData> = {
  columns: ColumnDef<TData, any>[]
  enableSelection: boolean
  enableExpansion: boolean
  rowActions?: (row: Row<TData>) => ReactNode
}

export function useTableColumns<TData>({
  columns,
  enableSelection,
  enableExpansion,
  rowActions,
}: UseTableColumnsOptions<TData>): ColumnDef<TData, any>[] {
  return useMemo(() => {
    const prepared = withFilterDefaults(columns)
    return [
      ...(enableExpansion ? [expandColumn<TData>()] : []),
      ...(enableSelection ? [selectionColumn<TData>()] : []),
      ...prepared,
      ...(rowActions ? [actionsColumn<TData>(rowActions)] : []),
    ]
  }, [columns, enableSelection, enableExpansion, rowActions])
}
