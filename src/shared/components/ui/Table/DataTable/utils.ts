import type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  FilterFn,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table";
import type {
  PersistedTableState,
  TableColumnMeta,
  TableDensity,
} from "./types";

/* ------------------------------------------------------------------ filters */
export function toDatePart(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) {
    const month = `${value.getMonth() + 1}`.padStart(2, "0");
    const day = `${value.getDate()}`.padStart(2, "0");
    return `${value.getFullYear()}-${month}-${day}`;
  }
  const match = String(value).match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}

export const dateEqualsFilter: FilterFn<any> = (row, columnId, filterValue) => {
  if (!filterValue) return true;
  return toDatePart(row.getValue(columnId)) === String(filterValue);
};

export function withFilterDefaults<TData>(
  columns: ColumnDef<TData, any>[],
): ColumnDef<TData, any>[] {
  return columns.map((column) => {
    const filter = (column.meta as TableColumnMeta | undefined)?.filter;
    if (!filter || column.filterFn) return column;
    if (filter === "date") return { ...column, filterFn: dateEqualsFilter };
    if (filter === "select") return { ...column, filterFn: "equalsString" };
    return column;
  });
}

export function columnLabel<TData, TValue>(
  column: Column<TData, TValue>,
): string {
  const header = column.columnDef.header;
  return typeof header === "string" ? header : column.id;
}

/* ------------------------------------------------------------------ storage */

export function loadPersistedState(key?: string): PersistedTableState {
  if (!key || typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PersistedTableState;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return {};
    return parsed;
  } catch {
    return {};
  }
}

export function savePersistedState(
  key: string | undefined,
  value: PersistedTableState,
) {
  if (!key || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    //
  }
}

export function restoreSorting(value: unknown): SortingState {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is { id: string; desc: boolean } => {
      return (
        Boolean(entry) &&
        typeof entry === "object" &&
        typeof (entry as { id?: unknown }).id === "string"
      );
    })
    .map((entry) => ({ id: entry.id, desc: Boolean(entry.desc) }));
}

export function restoreFilters(value: unknown): ColumnFiltersState {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is { id: string; value: unknown } => {
      return (
        Boolean(entry) &&
        typeof entry === "object" &&
        typeof (entry as { id?: unknown }).id === "string"
      );
    })
    .map((entry) => ({ id: entry.id, value: entry.value }));
}

export function restoreVisibility(value: unknown): VisibilityState {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter(
      ([, visible]) => typeof visible === "boolean",
    ),
  ) as VisibilityState;
}

export function restorePageSize(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

export function restoreDensity(value: unknown): TableDensity {
  return value === "compact" || value === "comfortable" ? value : "normal";
}
