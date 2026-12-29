import type { ReactNode } from "react";
import type {
  ColumnDef,
  ColumnFiltersState,
  Row,
  RowData,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    filter?: TableFilterType;
    filterOptions?: TableFilterOption[];
    filterPlaceholder?: string;
  }
}
export type TableFilterType = "text" | "select" | "date";
export type TableFilterOption = { label: string; value: string };
export type TableColumnMeta = {
  filter?: TableFilterType;
  filterOptions?: TableFilterOption[];
  filterPlaceholder?: string;
};
export type TableViewState = {
  pageIndex: number;
  pageSize: number;
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  globalFilter: string;
};
export type TableDensity = "compact" | "normal" | "comfortable";
export type PersistedTableState = {
  columnVisibility?: VisibilityState;
  sorting?: SortingState;
  columnFilters?: ColumnFiltersState;
  pageSize?: number;
  globalFilter?: string;
  density?: TableDensity;
};
export type DataTableProps<TData> = {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  getRowId?: (row: TData) => string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  title?: ReactNode;
  toolbar?: ReactNode;
  bulkActions?: ReactNode;
  searchPlaceholder?: string;
  columnsLabel?: string;
  densityLabel?: string;
  emptyLabel?: ReactNode;
  selectedLabel?: (count: number) => string;
  clearSelectionLabel?: string;
  pageLabel?: (page: number, total: number) => string;
  rowsLabel?: (from: number, to: number, total: number) => string;
  pageSizeOptions?: number[];
  allRowsLabel?: string;
  enableSelection?: boolean;
  onSelectionChange?: (rows: TData[]) => void;
  enableExpansion?: boolean;
  renderSubRow?: (row: Row<TData>) => ReactNode;
  rowActions?: (row: Row<TData>) => ReactNode;
  onRowClick?: (row: TData) => void;
  pageSize?: number;
  stickyHeader?: boolean;
  dense?: boolean;
  className?: string;
  enableColumnFilters?: boolean;
  storageKey?: string;
  manual?: boolean;
  rowCount?: number;
  viewState?: TableViewState;
  onViewStateChange?: (next: TableViewState) => void;
  resizable?: boolean;
  showFooter?: boolean;
};
