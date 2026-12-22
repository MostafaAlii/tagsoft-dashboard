import { useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  Inbox,
  Mail,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react'
import { Accordion } from '@/shared/components/ui/Accordion/Accordion'
import { Alert } from '@/shared/components/ui/Alert/Alert'
import { Breadcrumbs } from '@/shared/components/ui/Breadcrumbs/Breadcrumbs'
import { Button } from '@/shared/components/ui/Button/Button'
import { Card } from '@/shared/components/ui/Card/Card'
import Combobox, { type ComboboxOption } from '@/shared/components/ui/Combobox/Combobox'
import ConfirmDialog from '@/shared/components/ui/ConfirmDialog/ConfirmDialog'
import DatePicker, { DateRangePicker } from '@/shared/components/ui/DatePicker/DatePicker'
import Drawer from '@/shared/components/ui/Drawer/Drawer'
import {
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
} from '@/shared/components/ui/Dropdown/Dropdown'
import { EmptyState } from '@/shared/components/ui/EmptyState/EmptyState'
import FileUpload from '@/shared/components/ui/FileUpload/FileUpload'
import { Field } from '@/shared/components/ui/Form/Field'
import { Form, FormActions } from '@/shared/components/ui/Form/Form'
import { FormRepeater } from '@/shared/components/ui/Form/FormRepeater'
import { FormWizard } from '@/shared/components/ui/Form/FormWizard'
import { Checkbox } from '@/shared/components/ui/Form/inputs/Checkbox'
import { Input } from '@/shared/components/ui/Form/inputs/Input'
import { MultiSelect } from '@/shared/components/ui/Form/inputs/MultiSelect'
import { Select } from '@/shared/components/ui/Form/inputs/Select'
import { Switch } from '@/shared/components/ui/Form/inputs/Switch'
import { Modal } from '@/shared/components/ui/Modal/Modal'
import PageHeader from '@/shared/components/ui/PageHeader/PageHeader'
import { Pagination } from '@/shared/components/ui/Pagination/Pagination'
import { Skeleton, SkeletonText } from '@/shared/components/ui/Skeleton/Skeleton'
import { Spinner } from '@/shared/components/ui/Spinner/Spinner'
import { StatusBadge } from '@/shared/components/ui/StatusBadge/StatusBadge'
import { Tabs } from '@/shared/components/ui/Tabs/Tabs'
import { Widget } from '@/shared/components/ui/Widget/Widget'
//import { ToastProvider, useToast } from '@/shared/components/ui/Toast/Toast'
import { toast } from '@/shared/lib/toast'
import Tooltip from '@/shared/components/ui/Tooltip/Tooltip'

const tagOptions = [
  { value: 'invoices', label: 'فواتير' },
  { value: 'returns', label: 'مرتجعات' },
  { value: 'stock', label: 'مخزون' },
  { value: 'clients', label: 'عملاء' },
  { value: 'suppliers', label: 'موردين' },
  { value: 'expenses', label: 'مصروفات' },
]

const customerOptions: ComboboxOption[] = [
  { value: '1', label: 'شركة النور', description: '0100 000 0000', keywords: 'nour' },
  { value: '2', label: 'مؤسسة الدلتا', description: '0111 222 3333', keywords: 'delta' },
  { value: '3', label: 'مخازن الأمانة', description: '0122 444 5555', keywords: 'amana' },
  { value: '4', label: 'مجموعة الرياض', description: '0106 777 8888', keywords: 'riyadh' },
  { value: '5', label: 'شركة المستقبل', description: '0128 999 0000', keywords: 'mostakbal' },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="mb-4 text-sm font-semibold text-ink">{title}</h2>
      {children}
    </section>
  )
}

function ButtonsSection() {
  const [loading, setLoading] = useState(false)

  return (
    <Section title="الأزرار والسبينر">
      <div className="flex flex-wrap items-center gap-2">
        <Button>أساسى</Button>
        <Button variant="secondary">ثانوى</Button>
        <Button variant="ghost">شفاف</Button>
        <Button variant="danger">حذف</Button>
        <Button icon={<Plus className="size-4" />}>إضافة</Button>
        <Button
          loading={loading}
          onClick={() => {
            setLoading(true)
            window.setTimeout(() => setLoading(false), 1500)
          }}
        >
          تحميل
        </Button>
        <Button size="sm" variant="secondary">
          صغير
        </Button>
        <Button size="lg">كبير</Button>
      </div>

      <div className="mt-4 flex items-center gap-3 text-muted">
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" />
      </div>
    </Section>
  )
}

function WidgetsSection() {
  return (
    <Section title="Widget">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Widget
          label="إجمالي المبيعات"
          value="1,240,500 ج.م"
          hint="الشهر الحالى"
          delta={12.4}
          deltaLabel="عن الشهر اللى فات"
          icon={<Wallet className="size-4" />}
          tone="brand"
          trend={[12, 18, 15, 22, 28, 24, 31]}
        />

        <Widget
          label="فواتير متأخرة"
          value="7"
          delta={-3.1}
          deltaLabel="عن الأسبوع اللى فات"
          icon={<AlertTriangle className="size-4" />}
          tone="danger"
          trend={[9, 8, 10, 7, 8, 6, 7]}
        />

        <Widget label="بيتحمّل" value="" loading trend={[3, 5, 4, 6]} />
      </div>
    </Section>
  )
}

function CardsSection() {
  return (
    <Section title="Card">
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          title="آخر الفواتير"
          description="آخر 5 فواتير متعملة"
          action={
            <Button size="sm" variant="ghost">
              عرض الكل
            </Button>
          }
          footer={<span className="text-[12px] text-muted">آخر تحديث من 5 دقايق</span>}
        >
          <SkeletonText lines={3} />
        </Card>

        <Card variant="flat" padding="none" className="overflow-hidden">
          <div className="h-28 w-full bg-brand/10" />
          <div className="p-4">
            <p className="text-sm font-semibold text-ink">كارت بخلفية</p>
            <p className="mt-1 text-[12.5px] text-muted">
              padding=&quot;none&quot; عشان المحتوى يلزق في الحدود.
            </p>
          </div>
        </Card>
      </div>
    </Section>
  )
}

function StatusBadgesSection() {
  return (
    <Section title="StatusBadge">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone="success" dot>
          مدفوع
        </StatusBadge>
        <StatusBadge tone="warning" dot>
          معلّق
        </StatusBadge>
        <StatusBadge tone="danger" dot>
          متأخر
        </StatusBadge>
        <StatusBadge tone="info" dot>
          مرتجع
        </StatusBadge>
        <StatusBadge tone="brand">جديد</StatusBadge>
        <StatusBadge tone="neutral">مسودة</StatusBadge>
        <StatusBadge tone="success">مرحّل</StatusBadge>
      </div>
    </Section>
  )
}

function SkeletonsSection() {
  return (
    <Section title="Skeleton">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <div className="flex items-center gap-3">
            <Skeleton variant="circle" className="size-10" />
            <div className="flex-1">
              <SkeletonText lines={2} />
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-line p-4">
          <div className="flex items-center gap-3">
            <Skeleton variant="circle" className="size-9" />
            <Skeleton className="h-4 w-32" />
          </div>
          <SkeletonText lines={3} />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
      </div>
    </Section>
  )
}

function FieldsSection() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('mo@example')

  return (
    <Section title="الفورم">
      <Form onSubmit={(e) => e.preventDefault()} columns={2}>
        <Field label="الاسم" required hint="الاسم الكامل">
          {(props) => (
            <Input {...props} value={name} onChange={(e) => setName(e.target.value)} placeholder="مصطفى" />
          )}
        </Field>

        <Field label="البريد" error={email.includes('@') ? undefined : 'البريد غير صحيح'}>
          {(props) => (
            <Input
              {...props}
              icon={<Mail className="size-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </Field>

        <Field label="بحث">
          {(props) => (
            <Input {...props} icon={<Search className="size-4" />} placeholder="ابحث..." />
          )}
        </Field>

        <Field label="الفرع">
          {(props) => (
            <Select {...props} defaultValue="cairo">
              <option value="cairo">القاهرة</option>
              <option value="giza">الجيزة</option>
            </Select>
          )}
        </Field>
      </Form>

      <Form onSubmit={(e) => e.preventDefault()} className="mt-6 max-w-md">
        <Field label="اسم العميل">
          {(props) => <Input {...props} placeholder="اكتب الاسم" />}
        </Field>
        <FormActions>
          <Button type="button" variant="secondary">
            إلغاء
          </Button>
          <Button type="submit">حفظ</Button>
        </FormActions>
      </Form>
    </Section>
  )
}

function RepeaterSection() {
  const [phones, setPhones] = useState<{ number: string; label: string }[]>([
    { number: '', label: '' },
  ])

  return (
    <Section title="FormRepeater">
      <FormRepeater
        items={phones}
        onChange={setPhones}
        createItem={() => ({ number: '', label: '' })}
        addLabel="ضيف رقم"
        removeLabel="شيل الرقم"
        moveUpLabel="فوق"
        moveDownLabel="تحت"
        emptyLabel="مفيش أرقام لسه"
        itemTitle={(index) => `رقم ${index + 1}`}
        min={1}
        max={5}
        renderItem={(item, index) => (
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="الرقم">
              {(props) => (
                <Input
                  {...props}
                  value={item.number}
                  placeholder="0100 000 0000"
                  onChange={(e) => {
                    const next = [...phones]
                    next[index] = { ...next[index], number: e.target.value }
                    setPhones(next)
                  }}
                />
              )}
            </Field>

            <Field label="الوصف">
              {(props) => (
                <Input
                  {...props}
                  value={item.label}
                  placeholder="موبايل / أرضى"
                  onChange={(e) => {
                    const next = [...phones]
                    next[index] = { ...next[index], label: e.target.value }
                    setPhones(next)
                  }}
                />
              )}
            </Field>
          </div>
        )}
      />
    </Section>
  )
}

function ChoicesSection() {
  const [tags, setTags] = useState<string[]>(['invoices'])
  const [active, setActive] = useState(true)
  const [agree, setAgree] = useState(false)

  return (
    <Section title="الاختيارات">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="التاجات">
          {(props) => (
            <MultiSelect
              id={props.id}
              invalid={props.invalid}
              options={tagOptions}
              value={tags}
              onChange={setTags}
              placeholder="اختر..."
              searchPlaceholder="ابحث..."
              emptyLabel="مفيش نتائج"
            />
          )}
        </Field>

        <div className="space-y-4">
          <Switch
            id="demo-switch"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            label="مفعّل"
            hint="بيتحكم فى الظهور"
          />
          <Checkbox
            id="demo-checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            label="أوافق على الشروط"
            hint="لازم توافق قبل الحفظ"
          />
        </div>
      </div>
    </Section>
  )
}

function ComboboxSection() {
  const [customer, setCustomer] = useState<string | null>(null)

  return (
    <Section title="Combobox">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="العميل" hint="اكتب حرفين وهيلاقيه">
          {() => (
            <Combobox
              options={customerOptions}
              value={customer}
              onChange={setCustomer}
              placeholder="اختر عميل..."
              searchPlaceholder="ابحث بالاسم..."
              emptyLabel="مفيش نتائج"
              clearLabel="مسح"
            />
          )}
        </Field>

        <div className="rounded-xl border border-line bg-surface-2/40 p-3 text-[13px] text-muted">
          القيمة المختارة: {customer ?? 'مفيش'}
        </div>
      </div>
    </Section>
  )
}

function DatePickerSection() {
  const [date, setDate] = useState<string | null>(null)
  const [range, setRange] = useState<{ from: string | null; to: string | null }>({
    from: null,
    to: null,
  })

  return (
    <Section title="التاريخ">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="تاريخ الفاتورة">
          {() => (
            <DatePicker
              value={date}
              onChange={setDate}
              placeholder="اختار تاريخ"
              clearLabel="مسح"
            />
          )}
        </Field>

        <Field label="مدة التقرير">
          {() => (
            <DateRangePicker
              value={range}
              onChange={setRange}
              placeholder="من - إلى"
              clearLabel="مسح"
            />
          )}
        </Field>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[13px] text-muted">
        <CalendarDays className="size-4" />
        {date ?? 'مفيش تاريخ'} — {range.from ?? 'مفيش بداية'} / {range.to ?? 'مفيش نهاية'}
      </div>
    </Section>
  )
}

function NavigationSection() {
  const [line, setLine] = useState('overview')
  const [pills, setPills] = useState('day')
  const [enclosed, setEnclosed] = useState('all')

  return (
    <Section title="Breadcrumbs و Tabs">
      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Workspace', to: '/' },
            { label: 'المبيعات', to: '/sales' },
            { label: 'الفواتير' },
          ]}
        />

        <Tabs
          variant="line"
          value={line}
          onChange={setLine}
          items={[
            { value: 'overview', label: 'نظرة عامة' },
            { value: 'invoices', label: 'فواتير', badge: 12 },
            { value: 'returns', label: 'مرتجعات' },
          ]}
        />

        <Tabs
          variant="pills"
          value={pills}
          onChange={setPills}
          items={[
            { value: 'day', label: 'اليوم' },
            { value: 'week', label: 'الأسبوع' },
            { value: 'month', label: 'الشهر' },
          ]}
        />

        <Tabs
          variant="enclosed"
          value={enclosed}
          onChange={setEnclosed}
          items={[
            { value: 'all', label: 'الكل' },
            { value: 'unread', label: 'غير مقروء', badge: 3 },
            { value: 'archived', label: 'مؤرشف' },
          ]}
        />
      </div>
    </Section>
  )
}

function AccordionSection() {
  return (
    <Section title="Accordion">
      <div className="grid gap-5 md:grid-cols-2">
        <Accordion
          variant="separated"
          items={[
            { value: 'a', title: 'إعدادات الفاتورة', content: 'هنا تفاصيل إعدادات الفاتورة.' },
            { value: 'b', title: 'إعدادات المخزون', content: 'هنا تفاصيل إعدادات المخزون.' },
            { value: 'c', title: 'إعدادات الصلاحيات', content: 'هنا تفاصيل الصلاحيات.' },
          ]}
        />

        <Accordion
          variant="joined"
          type="multiple"
          defaultOpen={['a']}
          items={[
            { value: 'a', title: 'سياسة الاسترجاع', content: 'مدة الاسترجاع ١٤ يوم من تاريخ الفاتورة.' },
            { value: 'b', title: 'سياسة الشحن', content: 'الشحن مجانى فوق ١٠٠٠ جنيه.' },
            { value: 'c', title: 'الضمان', content: 'ضمان سنة على الأجهزة.' },
          ]}
        />
      </div>
    </Section>
  )
}

function PageHeaderSection() {
  return (
    <Section title="PageHeader">
      <div className="rounded-xl border border-line p-4">
        <PageHeader
          title="الفواتير"
          description="كل الفواتير الصادرة والمرتجعات فى مكان واحد"
          breadcrumbs={
            <Breadcrumbs
              items={[
                { label: 'Workspace', to: '/' },
                { label: 'المبيعات', to: '/sales' },
                { label: 'الفواتير' },
              ]}
            />
          }
          backLabel="رجوع"
          onBack={() => undefined}
          actions={
            <>
              <Button variant="secondary">تصدير</Button>
              <Button icon={<Plus className="size-4" />}>فاتورة جديدة</Button>
            </>
          }
        />
      </div>
    </Section>
  )
}

function TooltipSection() {
  return (
    <Section title="Tooltip">
      <div className="flex flex-wrap items-center gap-3">
        <Tooltip content="فوق" placement="top">
          <Button variant="secondary">فوق</Button>
        </Tooltip>
        <Tooltip content="تحت" placement="bottom">
          <Button variant="secondary">تحت</Button>
        </Tooltip>
        <Tooltip content="يمين" placement="right">
          <Button variant="secondary">يمين</Button>
        </Tooltip>
        <Tooltip content="شمال" placement="left">
          <Button variant="secondary">شمال</Button>
        </Tooltip>
        <Tooltip content="حذف الفاتورة" placement="top">
          <Button variant="ghost" icon={<Trash2 className="size-4" />} aria-label="حذف" />
        </Tooltip>
      </div>
    </Section>
  )
}

function OverlaysSection() {
  //const { toast } = useToast()
  const [open, setOpen] = useState(false)

  return (
    <Section title="القوايم والنوافذ والرسائل">
      <div className="flex flex-wrap items-center gap-2">
        <Dropdown
          trigger={({ toggle }) => (
            <Button variant="secondary" icon={<Bell className="size-4" />} onClick={toggle}>
              الإشعارات
            </Button>
          )}
          footer={<DropdownItem>عرض كل الإشعارات</DropdownItem>}
        >
          <DropdownLabel>الإشعارات</DropdownLabel>
          <DropdownItem>فاتورة جديدة</DropdownItem>
          <DropdownItem>مرتجع بانتظار المراجعة</DropdownItem>
          <DropdownSeparator />
          <Dropdown trigger={({ toggle }) => <DropdownItem onClick={toggle} keepOpen>تصفية</DropdownItem>}>
            <DropdownItem>اليوم</DropdownItem>
            <DropdownItem>هذا الأسبوع</DropdownItem>
            <DropdownItem>هذا الشهر</DropdownItem>
          </Dropdown>
        </Dropdown>

        <Button onClick={() => setOpen(true)}>فتح Modal</Button>

        <Button
          variant="secondary"
          onClick={() => toast({ title: 'تم الحفظ', description: 'كل حاجة تمام', variant: 'success' })}
        >
          Toast نجاح
        </Button>

        <Button
          variant="secondary"
          onClick={() => toast({ title: 'فيه مشكلة', description: 'حاول تانى', variant: 'error' })}
        >
          Toast خطأ
        </Button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="تأكيد الحفظ"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={() => setOpen(false)}>حفظ</Button>
          </>
        }
      >
        <p>ده محتوى المودال، جرب Esc أو الضغط بره.</p>
      </Modal>
    </Section>
  )
}

function ConfirmDialogSection() {
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  return (
    <Section title="ConfirmDialog">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="danger" onClick={() => setOpen(true)}>
          حذف الفاتورة
        </Button>
      </div>

      <ConfirmDialog
        open={open}
        title="حذف الفاتورة نهائياً؟"
        description="الفاتورة هتتشال من التقارير ومش هينفع ترجعها تانى."
        confirmLabel="احذف"
        cancelLabel="إلغاء"
        variant="danger"
        loading={deleting}
        icon={<AlertTriangle className="size-5 text-red-600" />}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setDeleting(true)
          window.setTimeout(() => {
            setDeleting(false)
            setOpen(false)
          }, 1200)
        }}
      />
    </Section>
  )
}

function DrawerSection() {
  const [side, setSide] = useState<'start' | 'end' | null>(null)

  return (
    <Section title="Drawer">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => setSide('end')}>
          من نهاية السطر
        </Button>
        <Button variant="secondary" onClick={() => setSide('start')}>
          من بداية السطر
        </Button>
      </div>

      <Drawer
        open={side !== null}
        side={side ?? 'end'}
        onClose={() => setSide(null)}
        title="تفاصيل الفاتورة"
        description="INV-1042"
        closeLabel="إغلاق"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSide(null)}>
              إلغاء
            </Button>
            <Button onClick={() => setSide(null)}>حفظ</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="العميل">
            {(props) => <Input {...props} placeholder="اسم العميل" />}
          </Field>
          <Field label="التاريخ">
            {() => <DatePicker value={null} onChange={() => undefined} placeholder="اختار تاريخ" />}
          </Field>
          <SkeletonText lines={4} />
        </div>
      </Drawer>
    </Section>
  )
}

function AlertsSection() {
  return (
    <Section title="التنبيهات">
      <div className="space-y-3">
        <Alert variant="success" title="تم الحفظ">
          العملية تمت بنجاح.
        </Alert>
        <Alert variant="error" title="حصل خطأ">
          مفيش اتصال بالسيرفر.
        </Alert>
        <Alert variant="warning" title="خد بالك">
          الفاتورة هتتأخر.
        </Alert>
        <Alert variant="info" title="معلومة">
          ممكن تعدل بعدين.
        </Alert>
        <Alert variant="info" onClose={() => undefined}>
          تنبيه بيتقفل.
        </Alert>
      </div>
    </Section>
  )
}

function EmptyStatesSection() {
  return (
    <Section title="EmptyState">
      <div className="grid gap-5 md:grid-cols-2">
        <EmptyState
          title="مفيش فواتير"
          description="ابدأ بإضافة أول فاتورة وهتظهر هنا."
          icon={<Inbox className="size-6" />}
          action={<Button icon={<Plus className="size-4" />}>فاتورة جديدة</Button>}
        />

        <EmptyState
          title="مفيش نتائج للبحث"
          description="جرب كلمة تانية أو شيل الفلاتر."
          icon={<Search className="size-6" />}
        />
      </div>
    </Section>
  )
}

function FileUploadSection() {
  const [files, setFiles] = useState<File[]>([])

  return (
    <Section title="FileUpload">
      <FileUpload
        files={files}
        onChange={setFiles}
        accept="image/*,.pdf"
        multiple
        maxSizeMB={5}
        dropLabel="اسحب الملفات هنا أو"
        browseLabel="اختار من جهازك"
        hintLabel="صور أو PDF، أقصى حجم 5 ميجا للملف"
        removeLabel="شيل الملف"
        wrongTypeLabel="نوع الملف مش مسموح"
        tooLargeLabel={(max) => `الملف أكبر من ${max} ميجا`}
      />
    </Section>
  )
}

function PaginationSection() {
  const [numbersPage, setNumbersPage] = useState(1)
  const [simplePage, setSimplePage] = useState(3)
  const [compactPage, setCompactPage] = useState(2)

  return (
    <Section title="Pagination">
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-[12px] text-muted">أرقام</p>
          <Pagination page={numbersPage} totalPages={12} onChange={setNumbersPage} variant="numbers" />
        </div>

        <div className="space-y-2">
          <p className="text-[12px] text-muted">بسيط</p>
          <Pagination page={simplePage} totalPages={8} onChange={setSimplePage} variant="simple" />
        </div>

        <div className="space-y-2">
          <p className="text-[12px] text-muted">مصغّر</p>
          <Pagination page={compactPage} totalPages={6} onChange={setCompactPage} variant="compact" />
        </div>
      </div>
    </Section>
  )
}

function WizardSection() {
  return (
    <Section title="Form wizard">
      <FormWizard
        steps={[
          { id: 'one', label: 'البيانات', content: <p className="text-sm text-muted">خطوة أولى</p> },
          { id: 'two', label: 'التفاصيل', content: <p className="text-sm text-muted">خطوة تانية</p> },
          { id: 'three', label: 'المراجعة', content: <p className="text-sm text-muted">خطوة تالتة</p> },
        ]}
        onFinish={() => undefined}
      />
    </Section>
  )
}

export default function UiKitPage() {
  return (
    //<ToastProvider>
      <div className="mx-auto max-w-5xl space-y-5">
        <h1 className="text-lg font-semibold text-ink">مكتبة المكوّنات</h1>
        <ButtonsSection />
        <WidgetsSection />
        <CardsSection />
        <StatusBadgesSection />
        <SkeletonsSection />
        <FieldsSection />
        <RepeaterSection />
        <ChoicesSection />
        <ComboboxSection />
        <DatePickerSection />
        <NavigationSection />
        <AccordionSection />
        <PageHeaderSection />
        <TooltipSection />
        <OverlaysSection />
        <ConfirmDialogSection />
        <DrawerSection />
        <AlertsSection />
        <EmptyStatesSection />
        <FileUploadSection />
        <PaginationSection />
        <WizardSection />
      </div>
    //</ToastProvider>
  )
}
