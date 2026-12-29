import type { DataTableProps } from './types'
import { DataTable } from './DataTable'
export function DataTablePro<TData>(props: DataTableProps<TData>) {
  return <DataTable<TData> {...props} resizable showFooter />
}
