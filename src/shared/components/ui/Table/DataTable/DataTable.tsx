import { cn } from '@/shared/lib/cn'
import type { DataTableProps, TableDensity } from './types'
import { useDataTable } from './useDataTable'
import { useTableColumns } from './useTableColumns'
import { DataTableSelectionBar, DataTableToolbar } from './DataTableToolbar'
import { DataTableHeader } from './DataTableHeader'
import { DataTableBody, DataTableTotals } from './DataTableBody'
import { DataTablePagination } from './DataTablePagination'

const densityPadding: Record<TableDensity, string> = {
  compact: 'py-1.5',
  normal: 'py-2.5',
  comfortable: 'py-4',
}
export function DataTable<TData>({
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
  pageSizeOptions = [10, 20, 50, 100],
  allRowsLabel,
  enableSelection = false,
  onSelectionChange,
  enableExpansion = false,
  renderSubRow,
  rowActions,
  onRowClick,
  pageSize = 10,
  stickyHeader = true,
  dense = false,
  className,
  enableColumnFilters = true,
  storageKey,
  manual = false,
  rowCount,
  viewState,
  onViewStateChange,
  resizable = false,
  showFooter = false,
}: DataTableProps<TData>) {
  const preparedColumns = useTableColumns({ columns, enableSelection, enableExpansion, rowActions })

  const {
    table,
    density,
    setDensity,
    globalFilter,
    handleGlobalFilterChange,
    changePageSize,
    clearFilters,
    resetSelection,
    rows,
    pageIndex,
    currentPageSize,
    totalPages,
    totalRows,
    firstRow,
    lastRow,
    selectedCount,
    hideableColumns,
    headerGroups,
    filterHeaders,
    showFilterRow,
    hasActiveFilters,
    columnCount,
  } = useDataTable<TData>({
    data,
    columns: preparedColumns,
    getRowId,
    pageSize,
    storageKey,
    manual,
    rowCount,
    viewState,
    onViewStateChange,
    onSelectionChange,
    enableExpansion,
    enableColumnFilters,
    persistDensity: Boolean(densityLabel),
    resizable,
  })

  const cellPadding = dense ? 'py-1.5' : densityPadding[density]
  const hasFooter =
    showFooter &&
    table.getFooterGroups().some((group) => group.headers.some((header) => header.column.columnDef.footer))

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-line bg-surface', className)}>
      <DataTableToolbar
        title={title}
        toolbar={toolbar}
        searchPlaceholder={searchPlaceholder}
        globalFilter={globalFilter}
        onGlobalFilterChange={handleGlobalFilterChange}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        pageSize={currentPageSize}
        totalRows={totalRows}
        pageSizeOptions={pageSizeOptions}
        allRowsLabel={allRowsLabel}
        onChangePageSize={changePageSize}
        columnsLabel={columnsLabel}
        hideableColumns={hideableColumns}
        densityLabel={densityLabel}
        density={density}
        onChangeDensity={setDensity}
      />

      {enableSelection && selectedCount > 0 ? (
        <DataTableSelectionBar
          count={selectedCount}
          label={selectedLabel}
          clearLabel={clearSelectionLabel}
          bulkActions={bulkActions}
          onClear={resetSelection}
        />
      ) : null}

      <div className="overflow-auto">
        <table
          className="w-full border-collapse"
          style={resizable ? { minWidth: table.getTotalSize() } : undefined}
        >
          <DataTableHeader
            table={table}
            headerGroups={headerGroups}
            filterHeaders={filterHeaders}
            showFilterRow={showFilterRow}
            stickyHeader={stickyHeader}
            resizable={resizable}
          />

          <DataTableBody
            table={table}
            rows={rows}
            columnCount={columnCount}
            cellPadding={cellPadding}
            loading={loading}
            error={error}
            onRetry={onRetry}
            emptyLabel={emptyLabel}
            onRowClick={onRowClick}
            renderSubRow={enableExpansion ? renderSubRow : undefined}
            resizable={resizable}
          />

          {hasFooter ? <DataTableTotals table={table} /> : null}
        </table>
      </div>

      <DataTablePagination
        firstRow={firstRow}
        lastRow={lastRow}
        totalRows={totalRows}
        rowsLabel={rowsLabel}
        page={pageIndex + 1}
        totalPages={totalPages}
        pageLabel={pageLabel}
        loading={loading}
        canPreviousPage={table.getCanPreviousPage()}
        canNextPage={table.getCanNextPage()}
        onPrevious={() => table.previousPage()}
        onNext={() => table.nextPage()}
      />
    </div>
  )
}
