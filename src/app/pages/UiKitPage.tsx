import { useState, type ReactNode } from 'react'
import { Bell, Mail, Plus, Search } from 'lucide-react'
import { Alert } from '@/shared/components/ui/Alert/Alert'
import { Button } from '@/shared/components/ui/Button/Button'
import {
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
} from '@/shared/components/ui/Dropdown/Dropdown'
import { Field } from '@/shared/components/ui/Form/Field'
import { Form, FormActions } from '@/shared/components/ui/Form/Form'
import { FormWizard } from '@/shared/components/ui/Form/FormWizard'
import { Checkbox } from '@/shared/components/ui/Form/inputs/Checkbox'
import { Input } from '@/shared/components/ui/Form/inputs/Input'
import { MultiSelect } from '@/shared/components/ui/Form/inputs/MultiSelect'
import { Select } from '@/shared/components/ui/Form/inputs/Select'
import { Switch } from '@/shared/components/ui/Form/inputs/Switch'
import { Modal } from '@/shared/components/ui/Modal/Modal'
import { Pagination } from '@/shared/components/ui/Pagination/Pagination'
import { Spinner } from '@/shared/components/ui/Spinner/Spinner'
import { ToastProvider, useToast } from '@/shared/components/ui/Toast/Toast'

const tagOptions = [
  { value: 'invoices', label: 'فواتير' },
  { value: 'returns', label: 'مرتجعات' },
  { value: 'stock', label: 'مخزون' },
  { value: 'clients', label: 'عملاء' },
  { value: 'suppliers', label: 'موردين' },
  { value: 'expenses', label: 'مصروفات' },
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

function OverlaysSection() {
  const { toast } = useToast()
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
          <Dropdown trigger={({ toggle }) => <DropdownItem onClick={toggle}>تصفية</DropdownItem>}>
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
    <ToastProvider>
      <div className="mx-auto max-w-5xl space-y-5">
        <h1 className="text-lg font-semibold text-ink">مكتبة المكوّنات</h1>
        <ButtonsSection />
        <FieldsSection />
        <ChoicesSection />
        <OverlaysSection />
        <AlertsSection />
        <PaginationSection />
        <WizardSection />
      </div>
    </ToastProvider>
  )
}