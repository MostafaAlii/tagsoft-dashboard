import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'

type DataTablePaginationProps = {
  firstRow: number
  lastRow: number
  totalRows: number
  rowsLabel?: (from: number, to: number, total: number) => string
  page: number
  totalPages: number
  pageLabel?: (page: number, total: number) => string
  loading: boolean
  canPreviousPage: boolean
  canNextPage: boolean
  onPrevious: () => void
  onNext: () => void
}
export function DataTablePagination({
  firstRow,
  lastRow,
  totalRows,
  rowsLabel,
  page,
  totalPages,
  pageLabel,
  loading,
  canPreviousPage,
  canNextPage,
  onPrevious,
  onNext,
}: DataTablePaginationProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted">
        {rowsLabel ? rowsLabel(firstRow, lastRow, totalRows) : `${firstRow}-${lastRow} / ${totalRows}`}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="secondary"
            onClick={onPrevious}
            disabled={loading || !canPreviousPage}
            aria-label="previous"
          >
            <ChevronLeft className="size-4 rtl:-scale-x-100" />
          </Button>

          <span className="min-w-20 text-center text-xs text-muted">
            {pageLabel ? pageLabel(page, totalPages) : `${page} / ${totalPages}`}
          </span>

          <Button
            size="sm"
            variant="secondary"
            onClick={onNext}
            disabled={loading || !canNextPage}
            aria-label="next"
          >
            <ChevronRight className="size-4 rtl:-scale-x-100" />
          </Button>
        </div>
      </div>
    </div>
  )
}
