import { useCallback, useEffect, useRef, useState } from 'react'
import type { ColumnDef, ColumnFiltersState, Row, SortingState } from '@tanstack/react-table'
import { MoreHorizontal, Plus, RefreshCw, TriangleAlert } from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'
import { Dropdown, DropdownItem } from '@/shared/components/ui/Dropdown/Dropdown'
import { StatusBadge } from '@/shared/components/ui/StatusBadge/StatusBadge'
import { DataTable, DataTablePro } from '@/shared/components/ui/Table'

type InvoiceStatus = 'paid' | 'pending' | 'late'

type Invoice = {
  id: string
  number: string
  client: string
  date: string
  dateISO: string
  total: number
  status: InvoiceStatus
}

type InvoiceViewState = {
  pageIndex: number
  pageSize: number
  sorting: SortingState
  columnFilters: ColumnFiltersState
  globalFilter: string
}

const statusMap: Record<InvoiceStatus, { tone: 'success' | 'warning' | 'danger'; label: string }> = {
  paid: { tone: 'success', label: 'مدفوع' },
  pending: { tone: 'warning', label: 'معلّق' },
  late: { tone: 'danger', label: 'متأخر' },
}

const statusOptions = (Object.keys(statusMap) as InvoiceStatus[]).map((status) => ({
  label: statusMap[status].label,
  value: status,
}))

const invoices: Invoice[] = [
  { id: '1', number: 'INV-1042', client: 'شركة النور', date: '21 ديسمبر 2026', dateISO: '2026-12-21', total: 12450, status: 'paid' },
  { id: '2', number: 'INV-1041', client: 'مؤسسة الدلتا', date: '21 ديسمبر 2026', dateISO: '2026-12-21', total: 8900, status: 'pending' },
  { id: '3', number: 'INV-1040', client: 'مخازن الأمانة', date: '20 ديسمبر 2026', dateISO: '2026-12-20', total: 3200, status: 'late' },
  { id: '4', number: 'INV-1039', client: 'مجموعة الرياض', date: '20 ديسمبر 2026', dateISO: '2026-12-20', total: 24100, status: 'paid' },
  { id: '5', number: 'INV-1038', client: 'شركة المستقبل', date: '19 ديسمبر 2026', dateISO: '2026-12-19', total: 6750, status: 'pending' },
  { id: '6', number: 'INV-1037', client: 'مكتبة المعرفة', date: '19 ديسمبر 2026', dateISO: '2026-12-19', total: 1980, status: 'paid' },
  { id: '7', number: 'INV-1036', client: 'شركة النور', date: '18 ديسمبر 2026', dateISO: '2026-12-18', total: 15400, status: 'late' },
  { id: '8', number: 'INV-1035', client: 'مؤسسة الدلتا', date: '18 ديسمبر 2026', dateISO: '2026-12-18', total: 4300, status: 'paid' },
  { id: '9', number: 'INV-1034', client: 'مخازن الأمانة', date: '17 ديسمبر 2026', dateISO: '2026-12-17', total: 9900, status: 'pending' },
  { id: '10', number: 'INV-1033', client: 'مجموعة الرياض', date: '17 ديسمبر 2026', dateISO: '2026-12-17', total: 11200, status: 'paid' },
  { id: '11', number: 'INV-1032', client: 'شركة المستقبل', date: '16 ديسمبر 2026', dateISO: '2026-12-16', total: 2450, status: 'late' },
  { id: '12', number: 'INV-1031', client: 'مكتبة المعرفة', date: '16 ديسمبر 2026', dateISO: '2026-12-16', total: 7600, status: 'paid' },
]

const arabicMonths = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
]

const arabicDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number)
  return `${day} ${arabicMonths[month - 1]} ${year}`
}

const clients = ['شركة النور', 'مؤسسة الدلتا', 'مخازن الأمانة', 'مجموعة الرياض', 'شركة المستقبل', 'مكتبة المعرفة']
const statuses: InvoiceStatus[] = ['paid', 'pending', 'late']

/** 137 صف ثابت، بنستخدمه كأنه جاي من السيرفر */
const serverInvoices: Invoice[] = Array.from({ length: 137 }, (_, index) => {
  const sequence = 137 - index
  const date = new Date(Date.UTC(2026, 11, 21))
  date.setUTCDate(date.getUTCDate() - Math.floor(index / 3))
  const dateISO = date.toISOString().slice(0, 10)

  return {
    id: String(sequence),
    number: `INV-${1000 + sequence}`,
    client: clients[index % clients.length],
    date: arabicDate(dateISO),
    dateISO,
    total: 1200 + ((index * 917) % 23000),
    status: statuses[index % statuses.length],
  }
})

const money = (value: number) => `${value.toLocaleString('ar-EG')} ج.م`

const buildColumns = (withFooter: boolean): ColumnDef<Invoice>[] => [
  {
    accessorKey: 'number',
    header: 'رقم الفاتورة',
    size: 130,
    meta: { filter: 'text', filterPlaceholder: 'INV-1042' },
  },
  {
    accessorKey: 'client',
    header: 'العميل',
    size: 170,
    meta: { filter: 'text', filterPlaceholder: 'اسم العميل' },
  },
  {
    id: 'date',
    accessorFn: (row) => row.dateISO,
    header: 'التاريخ',
    size: 150,
    meta: { filter: 'date' },
    cell: ({ row }) => <span className="whitespace-nowrap">{row.original.date}</span>,
  },
  {
    accessorKey: 'total',
    header: 'الإجمالي',
    size: 140,
    cell: ({ row }) => <span className="tabular-nums">{money(row.original.total)}</span>,
    footer: withFooter
      ? ({ table }) => (
          <span className="tabular-nums">
            {money(table.getFilteredRowModel().rows.reduce((sum, row) => sum + row.original.total, 0))}
          </span>
        )
      : undefined,
  },
  {
    id: 'status',
    accessorFn: (row) => row.status,
    header: 'الحالة',
    size: 120,
    meta: { filter: 'select', filterOptions: statusOptions, filterPlaceholder: 'الحالة' },
    cell: ({ row }) => {
      const status = statusMap[row.original.status]
      return (
        <StatusBadge tone={status.tone} dot>
          {status.label}
        </StatusBadge>
      )
    },
  },
]

const columns = buildColumns(true)
const serverColumns = buildColumns(false)

function rowActions(row: Row<Invoice>) {
  return (
    <Dropdown
      trigger={({ toggle }) => (
        <Button size="sm" variant="ghost" onClick={toggle} aria-label="actions">
          <MoreHorizontal className="size-4" />
        </Button>
      )}
    >
      <DropdownItem onClick={() => console.log('edit', row.original.id)}>تعديل</DropdownItem>
      <DropdownItem onClick={() => console.log('print', row.original.id)}>طباعة</DropdownItem>
      <DropdownItem onClick={() => console.log('delete', row.original.id)}>حذف</DropdownItem>
    </Dropdown>
  )
}

function renderSubRow(row: Row<Invoice>) {
  return (
    <div className="grid gap-3 text-[13px] sm:grid-cols-3">
      <div>
        <p className="text-muted">العميل</p>
        <p className="font-semibold text-ink">{row.original.client}</p>
      </div>
      <div>
        <p className="text-muted">تاريخ الإصدار</p>
        <p className="font-semibold text-ink">{row.original.date}</p>
      </div>
      <div>
        <p className="text-muted">الإجمالي</p>
        <p className="font-semibold tabular-nums text-ink">{money(row.original.total)}</p>
      </div>
    </div>
  )
}

type InvoiceQuery = InvoiceViewState

const fakeApi = (query: InvoiceQuery) =>
  new Promise<{ rows: Invoice[]; total: number }>((resolve) => {
    window.setTimeout(() => {
      let rows = serverInvoices.slice()
      const search = query.globalFilter.trim().toLowerCase()

      if (search) {
        rows = rows.filter((row) =>
          [row.number, row.client, row.date, statusMap[row.status].label, String(row.total)].some((value) =>
            value.toLowerCase().includes(search),
          ),
        )
      }

      for (const filter of query.columnFilters) {
        const value = String(filter.value ?? '').toLowerCase()
        if (!value) continue
        if (filter.id === 'number') rows = rows.filter((row) => row.number.toLowerCase().includes(value))
        if (filter.id === 'client') rows = rows.filter((row) => row.client.toLowerCase().includes(value))
        if (filter.id === 'date') rows = rows.filter((row) => row.dateISO === value)
        if (filter.id === 'status') rows = rows.filter((row) => row.status === value)
      }

      const [sort] = query.sorting
      if (sort) {
        rows.sort((left, right) => {
          const pick = (row: Invoice) => {
            if (sort.id === 'date') return row.dateISO
            if (sort.id === 'total') return row.total
            if (sort.id === 'status') return statusMap[row.status].label
            if (sort.id === 'client') return row.client
            return row.number
          }
          const a = pick(left)
          const b = pick(right)
          const result =
            typeof a === 'number' && typeof b === 'number'
              ? a - b
              : String(a).localeCompare(String(b), 'ar')
          return sort.desc ? -result : result
        })
      }

      const total = rows.length
      const start = query.pageIndex * query.pageSize
      resolve({ rows: rows.slice(start, start + query.pageSize), total })
    }, 700)
  })

export function TablesPage() {
  const [localSelected, setLocalSelected] = useState<Invoice[]>([])
  const [proSelected, setProSelected] = useState<Invoice[]>([])

  const [view, setView] = useState<InvoiceViewState>({
    pageIndex: 0,
    pageSize: 10,
    sorting: [],
    columnFilters: [],
    globalFilter: '',
  })
  const [rows, setRows] = useState<Invoice[]>([])
  const [rowCount, setRowCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestRef = useRef(0)

  const load = useCallback(async () => {
    const requestId = requestRef.current + 1
    requestRef.current = requestId
    setLoading(true)
    setError(null)

    try {
      const result = await fakeApi(view)
      if (requestId !== requestRef.current) return
      setRows(result.rows)
      setRowCount(result.total)
    } catch {
      if (requestId !== requestRef.current) return
      setError('تعذر تحميل الفواتير من السيرفر.')
    } finally {
      if (requestId === requestRef.current) setLoading(false)
    }
  }, [view])

  useEffect(() => {
    void load()
  }, [load])

  const forceError = () => {
    requestRef.current += 1
    setLoading(false)
    setRows([])
    setError('تعذر تحميل الفواتير من السيرفر، جرب تاني.')
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-lg font-semibold text-ink">الجداول</h1>
        <p className="mt-1 text-[13px] text-muted">
          الجدول البسيط، والجدول الكامل بالفتح والإجراءات والإجماليات، وفلاتر الأعمدة وحفظ الحالة ووضع السيرفر.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">DataTable</h2>
        <DataTable
          data={invoices}
          columns={columns}
          storageKey="invoices-table-local"
          searchPlaceholder="ابحث برقم الفاتورة أو العميل..."
          emptyLabel="مفيش فواتير مطابقة"
          allRowsLabel="كل الصفوف"
          enableSelection
          onSelectionChange={setLocalSelected}
          rowsLabel={(from, to, total) => `${from}-${to} من ${total}`}
          pageLabel={(page, total) => `${page} من ${total}`}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">DataTablePro</h2>
        <DataTablePro
          data={invoices}
          columns={columns}
          title="الفواتير"
          storageKey="invoices-table"
          toolbar={
            <Button size="sm" icon={<Plus className="size-4" />}>
              فاتورة جديدة
            </Button>
          }
          bulkActions={
            <>
              <Button size="sm" variant="secondary">
                تصدير
              </Button>
              <Button size="sm" variant="danger">
                حذف
              </Button>
            </>
          }
          selectedLabel={(count) => `${count} محددين`}
          clearSelectionLabel="إلغاء التحديد"
          searchPlaceholder="ابحث..."
          columnsLabel="الأعمدة"
          densityLabel="الكثافة"
          emptyLabel="مفيش فواتير مطابقة"
          allRowsLabel="كل الصفوف"
          enableSelection
          onSelectionChange={setProSelected}
          enableExpansion
          renderSubRow={renderSubRow}
          rowActions={rowActions}
          rowsLabel={(from, to, total) => `${from}-${to} من ${total}`}
          pageLabel={(page, total) => `${page} من ${total}`}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">وضع السيرفر (manual)</h2>
        <DataTablePro
          data={rows}
          columns={serverColumns}
          title="فواتير من الـAPI"
          storageKey="invoices-table-server"
          manual
          loading={loading}
          error={error}
          onRetry={() => void load()}
          rowCount={rowCount}
          viewState={view}
          onViewStateChange={setView}
          toolbar={
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => void load()} icon={<RefreshCw className="size-4" />}>
                إعادة التحميل
              </Button>
              <Button size="sm" variant="danger" onClick={forceError} icon={<TriangleAlert className="size-4" />}>
                جرب الخطأ
              </Button>
            </div>
          }
          searchPlaceholder="ابحث..."
          columnsLabel="الأعمدة"
          densityLabel="الكثافة"
          emptyLabel="مفيش فواتير مطابقة"
          allRowsLabel="كل الصفوف"
          rowActions={rowActions}
          rowsLabel={(from, to, total) => `${from}-${to} من ${total}`}
          pageLabel={(page, total) => `${page} من ${total}`}
        />
      </section>

      <p className="text-xs text-muted">
        المحدد في DataTable: {localSelected.length} — المحدد في DataTablePro: {proSelected.length}
      </p>
    </div>
  )
}

export default TablesPage
