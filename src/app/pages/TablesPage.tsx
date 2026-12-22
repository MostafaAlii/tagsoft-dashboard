import { useState } from 'react'
import type { ColumnDef, Row } from '@tanstack/react-table'
import { MoreHorizontal, Plus } from 'lucide-react'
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
  total: number
  status: InvoiceStatus
}

const statusMap: Record<InvoiceStatus, { tone: 'success' | 'warning' | 'danger'; label: string }> = {
  paid: { tone: 'success', label: 'مدفوع' },
  pending: { tone: 'warning', label: 'معلّق' },
  late: { tone: 'danger', label: 'متأخر' },
}

const invoices: Invoice[] = [
  { id: '1', number: 'INV-1042', client: 'شركة النور', date: '21 ديسمبر 2026', total: 12450, status: 'paid' },
  { id: '2', number: 'INV-1041', client: 'مؤسسة الدلتا', date: '21 ديسمبر 2026', total: 8900, status: 'pending' },
  { id: '3', number: 'INV-1040', client: 'مخازن الأمانة', date: '20 ديسمبر 2026', total: 3200, status: 'late' },
  { id: '4', number: 'INV-1039', client: 'مجموعة الرياض', date: '20 ديسمبر 2026', total: 24100, status: 'paid' },
  { id: '5', number: 'INV-1038', client: 'شركة المستقبل', date: '19 ديسمبر 2026', total: 6750, status: 'pending' },
  { id: '6', number: 'INV-1037', client: 'مكتبة المعرفة', date: '19 ديسمبر 2026', total: 1980, status: 'paid' },
  { id: '7', number: 'INV-1036', client: 'شركة النور', date: '18 ديسمبر 2026', total: 15400, status: 'late' },
  { id: '8', number: 'INV-1035', client: 'مؤسسة الدلتا', date: '18 ديسمبر 2026', total: 4300, status: 'paid' },
  { id: '9', number: 'INV-1034', client: 'مخازن الأمانة', date: '17 ديسمبر 2026', total: 9900, status: 'pending' },
  { id: '10', number: 'INV-1033', client: 'مجموعة الرياض', date: '17 ديسمبر 2026', total: 11200, status: 'paid' },
  { id: '11', number: 'INV-1032', client: 'شركة المستقبل', date: '16 ديسمبر 2026', total: 2450, status: 'late' },
  { id: '12', number: 'INV-1031', client: 'مكتبة المعرفة', date: '16 ديسمبر 2026', total: 7600, status: 'paid' },
]

const money = (value: number) => `${value.toLocaleString('ar-EG')} ج.م`

const columns: ColumnDef<Invoice>[] = [
  { accessorKey: 'number', header: 'رقم الفاتورة', size: 130 },
  { accessorKey: 'client', header: 'العميل', size: 170 },
  { accessorKey: 'date', header: 'التاريخ', size: 140 },
  {
    accessorKey: 'total',
    header: 'الإجمالي',
    size: 140,
    cell: ({ row }) => <span className="tabular-nums">{money(row.original.total)}</span>,
    footer: ({ table }) => (
      <span className="tabular-nums">
        {money(table.getFilteredRowModel().rows.reduce((sum, row) => sum + row.original.total, 0))}
      </span>
    ),
  },
  {
    id: 'status',
    header: 'الحالة',
    size: 110,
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

export function TablesPage() {
  const [selected, setSelected] = useState<Invoice[]>([])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-lg font-semibold text-ink">الجداول</h1>
        <p className="mt-1 text-[13px] text-muted">الجدول البسيط، والجدول الكامل بالفتح والإجراءات والإجماليات.</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">DataTable</h2>
        <DataTable
          data={invoices}
          columns={columns}
          searchPlaceholder="ابحث برقم الفاتورة أو العميل..."
          emptyLabel="مفيش فواتير"
          allRowsLabel="كل الصفوف"
          enableSelection
          onSelectionChange={setSelected}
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
          emptyLabel="مفيش فواتير"
          allRowsLabel="كل الصفوف"
          enableSelection
          onSelectionChange={setSelected}
          enableExpansion
          renderSubRow={renderSubRow}
          rowActions={rowActions}
          rowsLabel={(from, to, total) => `${from}-${to} من ${total}`}
          pageLabel={(page, total) => `${page} من ${total}`}
        />
      </section>

      <p className="text-xs text-muted">المحدد: {selected.length}</p>
    </div>
  )
}

export default TablesPage
