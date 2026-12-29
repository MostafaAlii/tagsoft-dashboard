import { useEffect, useRef, useState } from "react";
import {
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ExpandedState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type Updater,
  type VisibilityState,
} from "@tanstack/react-table";
import type { TableColumnMeta, TableDensity, TableViewState } from "./types";
import {
  loadPersistedState,
  restoreDensity,
  restoreFilters,
  restorePageSize,
  restoreSorting,
  restoreVisibility,
  savePersistedState,
} from "./utils";

type UseDataTableOptions<TData> = {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  getRowId?: (row: TData) => string;
  pageSize: number;
  storageKey?: string;
  manual: boolean;
  rowCount?: number;
  viewState?: TableViewState;
  onViewStateChange?: (next: TableViewState) => void;
  onSelectionChange?: (rows: TData[]) => void;
  enableExpansion: boolean;
  enableColumnFilters: boolean;
  persistDensity: boolean;
  resizable: boolean;
};
export function useDataTable<TData>({
  data,
  columns,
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
  persistDensity,
  resizable,
}: UseDataTableOptions<TData>) {
  const controlled = manual ? viewState : undefined;
  const [persisted] = useState(() => loadPersistedState(storageKey));

  const [sorting, setSorting] = useState<SortingState>(
    () => controlled?.sorting ?? restoreSorting(persisted.sorting),
  );
  const [globalFilter, setGlobalFilter] = useState<string>(
    () =>
      controlled?.globalFilter ??
      (manual ? "" : (persisted.globalFilter ?? "")),
  );
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(
    () =>
      controlled?.columnFilters ??
      (manual ? [] : restoreFilters(persisted.columnFilters)),
  );
  const [pagination, setPagination] = useState<PaginationState>(() => ({
    pageIndex: controlled?.pageIndex ?? 0,
    pageSize:
      controlled?.pageSize ?? restorePageSize(persisted.pageSize) ?? pageSize,
  }));
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    () => restoreVisibility(persisted.columnVisibility),
  );
  const [density, setDensity] = useState<TableDensity>(() =>
    persistDensity ? restoreDensity(persisted.density) : "normal",
  );
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({
    left: [],
    right: [],
  });

  const emitRef = useRef(onViewStateChange);
  emitRef.current = onViewStateChange;

  const viewStateKey = controlled ? JSON.stringify(controlled) : "";

  useEffect(() => {
    if (!controlled) return;
    setSorting(restoreSorting(controlled.sorting));
    setColumnFilters(restoreFilters(controlled.columnFilters));
    setGlobalFilter(controlled.globalFilter ?? "");
    setPagination({
      pageIndex: controlled.pageIndex,
      pageSize: controlled.pageSize,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewStateKey]);

  const emitView = (patch: Partial<TableViewState>) => {
    if (!manual) return;
    emitRef.current?.({
      pageIndex: patch.pageIndex ?? pagination.pageIndex,
      pageSize: patch.pageSize ?? pagination.pageSize,
      sorting: patch.sorting ?? sorting,
      columnFilters: patch.columnFilters ?? columnFilters,
      globalFilter: patch.globalFilter ?? globalFilter,
    });
  };

  const handleSortingChange = (updater: Updater<SortingState>) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    setSorting(next);
    if (manual) {
      setPagination((previous) => ({ ...previous, pageIndex: 0 }));
      emitView({ sorting: next, pageIndex: 0 });
    }
  };

  const handleColumnFiltersChange = (updater: Updater<ColumnFiltersState>) => {
    const next =
      typeof updater === "function" ? updater(columnFilters) : updater;
    setColumnFilters(next);
    if (manual) {
      setPagination((previous) => ({ ...previous, pageIndex: 0 }));
      emitView({ columnFilters: next, pageIndex: 0 });
    }
  };

  const handleGlobalFilterChange = (updater: Updater<string>) => {
    const next =
      typeof updater === "function" ? updater(globalFilter) : updater;
    setGlobalFilter(next);
    if (manual) {
      setPagination((previous) => ({ ...previous, pageIndex: 0 }));
      emitView({ globalFilter: next, pageIndex: 0 });
    }
  };

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    const next = typeof updater === "function" ? updater(pagination) : updater;
    setPagination(next);
    emitView({ pageIndex: next.pageIndex, pageSize: next.pageSize });
  };

  const table = useReactTable({
    data,
    columns,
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
    pageCount: manual
      ? Math.max(1, Math.ceil((rowCount ?? data.length) / pagination.pageSize))
      : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: manual ? undefined : getSortedRowModel(),
    getFilteredRowModel: manual ? undefined : getFilteredRowModel(),
    getPaginationRowModel: manual ? undefined : getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    enableColumnResizing: resizable,
    columnResizeMode: resizable ? "onChange" : undefined,
  });

  const selectionRef = useRef(onSelectionChange);
  selectionRef.current = onSelectionChange;

  useEffect(() => {
    selectionRef.current?.(
      table.getSelectedRowModel().rows.map((row) => row.original),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowSelection]);

  useEffect(() => {
    const saved = manual
      ? { columnVisibility, sorting, pageSize: pagination.pageSize }
      : {
          columnVisibility,
          sorting,
          pageSize: pagination.pageSize,
          globalFilter,
          columnFilters,
        };
    savePersistedState(
      storageKey,
      persistDensity ? { ...saved, density } : saved,
    );
  }, [
    storageKey,
    manual,
    persistDensity,
    columnVisibility,
    sorting,
    pagination.pageSize,
    globalFilter,
    columnFilters,
    density,
  ]);

  const rows = table.getRowModel().rows;
  const pageIndex = pagination.pageIndex;
  const currentPageSize = pagination.pageSize;
  const totalPages = Math.max(table.getPageCount(), 1);
  const totalRows = manual
    ? (rowCount ?? data.length)
    : table.getFilteredRowModel().rows.length;
  const firstRow = rows.length === 0 ? 0 : pageIndex * currentPageSize + 1;
  const lastRow = pageIndex * currentPageSize + rows.length;
  const selectedCount = Object.keys(rowSelection).filter(
    (key) => rowSelection[key],
  ).length;
  const hideableColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide());
  const headerGroups = table.getHeaderGroups();
  const filterHeaders = headerGroups[0]?.headers ?? [];
  const showFilterRow =
    enableColumnFilters &&
    table
      .getVisibleLeafColumns()
      .some((column) =>
        Boolean((column.columnDef.meta as TableColumnMeta)?.filter),
      );
  const hasActiveFilters =
    columnFilters.length > 0 || globalFilter.trim().length > 0;
  const columnCount = table.getVisibleLeafColumns().length;

  const changePageSize = (size: number) => {
    setPagination({ pageIndex: 0, pageSize: size });
    emitView({ pageIndex: 0, pageSize: size });
  };

  const clearFilters = () => {
    setColumnFilters([]);
    setGlobalFilter("");
    setPagination((previous) => ({ ...previous, pageIndex: 0 }));
    if (manual) emitView({ columnFilters: [], globalFilter: "", pageIndex: 0 });
  };

  const resetSelection = () => table.resetRowSelection();

  return {
    table,
    sorting,
    columnFilters,
    globalFilter,
    pagination,
    rowSelection,
    density,
    setDensity,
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
  };
}
