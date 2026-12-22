import { useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  BookOpen,
  Boxes,
  Folder,
  Headphones,
  Home,
  Laptop,
  Moon,
  Package,
  PenTool,
  Shirt,
  Smartphone,
  Snowflake,
  Sun,
  WashingMachine,
} from 'lucide-react'
import { Button } from '@/shared/components/ui/Button/Button'
import { TreeView } from '@/shared/components/ui/TreeView'
import type { DropPosition, TreeMovePayload, TreeNode, TreeSelectionPayload, TreeVariant } from '@/shared/components/ui/TreeView'
import { cn } from '@/shared/lib/cn'

const num = (value: number) => new Intl.NumberFormat('ar-EG').format(value)

const categoryTree: TreeNode[] = [
  {
    id: 'electronics',
    label: 'إلكترونيات',
    icon: <Laptop className="size-4" />,
    badge: num(128),
    children: [
      {
        id: 'phones',
        label: 'موبايلات وتابلت',
        icon: <Smartphone className="size-4" />,
        badge: num(24),
        children: [
          { id: 'android', label: 'أندرويد', badge: num(18) },
          { id: 'iphone', label: 'آيفون', badge: num(6) },
        ],
      },
      {
        id: 'laptops',
        label: 'لابتوبات',
        icon: <Laptop className="size-4" />,
        badge: num(12),
        children: [
          { id: 'business-laptops', label: 'لابتوبات أعمال', badge: num(7) },
          { id: 'gaming-laptops', label: 'لابتوبات ألعاب', badge: num(5) },
        ],
      },
      {
        id: 'headphones',
        label: 'سماعات',
        icon: <Headphones className="size-4" />,
        badge: num(32),
      },
    ],
  },
  {
    id: 'appliances',
    label: 'أجهزة منزلية',
    icon: <Home className="size-4" />,
    badge: num(54),
    children: [
      {
        id: 'fridges',
        label: 'ثلاجات',
        icon: <Boxes className="size-4" />,
        badge: num(9),
        children: [
          { id: 'fridges-small', label: 'ثلاجات صغيرة', badge: num(4) },
          { id: 'fridges-large', label: 'ثلاجات كبيرة', badge: num(5) },
        ],
      },
      {
        id: 'washers',
        label: 'غسالات',
        icon: <WashingMachine className="size-4" />,
        badge: num(11),
      },
      {
        id: 'ac',
        label: 'مكيفات (موقوفة مؤقتًا)',
        icon: <Snowflake className="size-4" />,
        badge: num(14),
        disabled: true,
      },
    ],
  },
  {
    id: 'fashion',
    label: 'أزياء',
    icon: <Shirt className="size-4" />,
    badge: num(76),
    children: [
      {
        id: 'men',
        label: 'رجالي',
        badge: num(30),
        children: [
          { id: 'shirts', label: 'قمصان', badge: num(12) },
          { id: 'shoes', label: 'أحذية', badge: num(18) },
        ],
      },
      {
        id: 'women',
        label: 'حريمي',
        badge: num(34),
        children: [
          { id: 'dresses', label: 'فساتين', badge: num(20) },
          { id: 'bags', label: 'حقائب', badge: num(14) },
        ],
      },
    ],
  },
  {
    id: 'office',
    label: 'مستلزمات مكتبية',
    icon: <BookOpen className="size-4" />,
    badge: num(21),
    children: [
      {
        id: 'pens',
        label: 'أقلام',
        icon: <PenTool className="size-4" />,
        badge: num(8),
      },
      { id: 'notebooks', label: 'دفاتر', badge: num(7) },
      { id: 'paper', label: 'أوراق طباعة', badge: num(6), disabled: true },
    ],
  },
]

const lazyTree: TreeNode[] = [
  {
    id: 'warehouse',
    label: 'المخزن الرئيسي',
    icon: <Package className="size-4" />,
    meta: { hasChildren: true },
  },
  {
    id: 'branches',
    label: 'الفروع',
    icon: <Folder className="size-4" />,
    meta: { hasChildren: true },
  },
  {
    id: 'archive',
    label: 'أرشيف 2025',
    icon: <Folder className="size-4" />,
    meta: { hasChildren: true },
  },
]

const lazyChildren: Record<string, TreeNode[]> = {
  warehouse: [
    { id: 'wh-a', label: 'رف A - إلكترونيات', badge: num(42) },
    { id: 'wh-b', label: 'رف B - أجهزة منزلية', badge: num(18) },
    { id: 'wh-c', label: 'رف C - مستلزمات', badge: num(31) },
  ],
  branches: [
    { id: 'br-cairo', label: 'فرع القاهرة', badge: num(12) },
    { id: 'br-giza', label: 'فرع الجيزة', badge: num(7) },
  ],
  archive: [{ id: 'ar-2025', label: 'أرشيف 2025', badge: num(0) }],
}

const variants: { id: TreeVariant; label: string }[] = [
  { id: 'guide', label: 'دليل كلاسيكي' },
  { id: 'cards', label: 'بطاقات متداخلة' },
  { id: 'compact', label: 'كومباكت' },
]


let newNodeSeq = 0

function cloneTree(nodes: TreeNode[]): TreeNode[] {
  return nodes.map((node) => ({ ...node, children: node.children ? cloneTree(node.children) : undefined }))
}

function renameNode(nodes: TreeNode[], id: string, label: string): TreeNode[] {
  return nodes.map((node) =>
    node.id === id
      ? { ...node, label }
      : node.children
        ? { ...node, children: renameNode(node.children, id, label) }
        : node,
  )
}

function removeNode(nodes: TreeNode[], id: string): TreeNode[] {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) => (node.children ? { ...node, children: removeNode(node.children, id) } : node))
}

function findNode(nodes: TreeNode[], id: string): TreeNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children) {
      const found = findNode(node.children, id)
      if (found) return found
    }
  }
  return null
}

function addChildNode(nodes: TreeNode[], parentId: string, child: TreeNode): TreeNode[] {
  return nodes.map((node) => {
    if (node.id === parentId) return { ...node, children: [...(node.children ?? []), child] }
    if (node.children) return { ...node, children: addChildNode(node.children, parentId, child) }
    return node
  })
}

function moveNode(nodes: TreeNode[], { dragId, targetId, position }: TreeMovePayload): TreeNode[] {
  if (dragId === targetId) return nodes
  const dragged = findNode(nodes, dragId)
  if (!dragged) return nodes

  const without = removeNode(nodes, dragId)
  const insert = (list: TreeNode[]): TreeNode[] => {
    const out: TreeNode[] = []
    for (const node of list) {
      if (node.id === targetId) {
        if (position === 'inside') {
          out.push({ ...node, children: [...(node.children ?? []), dragged] })
          continue
        }
        if (position === 'before') {
          out.push(dragged, node)
          continue
        }
        out.push(node, dragged)
        continue
      }
      out.push(node.children ? { ...node, children: insert(node.children) } : node)
    }
    return out
  }

  const next = insert(without)
  return findNode(next, dragId) ? next : nodes
}

/* ---------- الصفحة ---------- */

export function TreeViewPage() {
  const [variant, setVariant] = useState<TreeVariant>('guide')
  const [dark, setDark] = useState(false)

  const [selection, setSelection] = useState<TreeSelectionPayload>({
    selectedIds: [],
    indeterminateIds: [],
    checkedIds: [],
  })

  const [search, setSearch] = useState('')
  const searchTree = useMemo(() => [...categoryTree, ...lazyTree], [])
  const [failedOnce, setFailedOnce] = useState(false)

  const [editableTree, setEditableTree] = useState<TreeNode[]>(() => cloneTree(categoryTree.slice(0, 3)))

  const { control, watch } = useForm<{ category: string }>({ defaultValues: { category: '' } })
  const pickedCategory = watch('category')

  const loadChildren = (node: TreeNode): Promise<TreeNode[]> =>
    new Promise((resolve, reject) => {
      window.setTimeout(() => {
        if (node.id === 'archive' && !failedOnce) {
          setFailedOnce(true)
          reject(new Error('load failed'))
          return
        }
        resolve(lazyChildren[node.id] ?? [])
      }, 700)
    })

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
  }

  const selectedLabels = useMemo(() => {
    const find = (nodes: TreeNode[], id: string): string | null => {
      for (const node of nodes) {
        if (node.id === id) return node.label
        if (node.children) {
          const found = find(node.children, id)
          if (found) return found
        }
      }
      return null
    }
    return selection.selectedIds.map((id) => find(categoryTree, id) ?? id)
  }, [selection.selectedIds])

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-6">
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg leading-7 font-semibold text-ink">شجرة العقد (TreeView)</h1>
            <p className="mt-1 text-[13px] text-muted">
              نفس الداتا ونفس السلوك في تلات أشكال، والفرق في الشكل بس.
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={toggleTheme} icon={dark ? <Sun className="size-4" /> : <Moon className="size-4" />}>
            {dark ? 'نهاري' : 'ليلي'}
          </Button>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-surface p-1" role="tablist" aria-label="شكل الشجرة">
          {variants.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={variant === option.id}
              onClick={() => setVariant(option.id)}
              className={cn(
                'flex-1 cursor-pointer rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors',
                variant === option.id ? 'bg-brand text-white' : 'text-muted hover:bg-surface-2 hover:text-ink',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm leading-6 font-semibold text-ink">1. تحديد متعدد بالـ checkbox (cascade + indeterminate)</h2>
          <p className="mt-1 text-[12px] text-muted">
            علّم قسم يعلّم كل اللي تحته، وعلّم بعض الأولاد يخلي الأب indeterminate.
          </p>
        </div>

        <TreeView
          data={categoryTree}
          variant={variant}
          selectionMode="checkbox"
          defaultExpandedIds={['electronics', 'fashion']}
          onSelectionChange={setSelection}
          storageKey="demo-tree-checkbox"
          ariaLabel="شجرة الأقسام"
        />

        <div className="rounded-xl border border-line bg-surface p-3 text-[12px] text-muted">
          <p>
            متحدد فعليًا: <span className="font-semibold text-ink">{selection.selectedIds.length}</span> · كل اللي
            العلَم بتاعه متحدد: <span className="font-semibold text-ink">{selection.checkedIds.length}</span> · نص
            متحدد: <span className="font-semibold text-ink">{selection.indeterminateIds.length}</span>
          </p>
          {selectedLabels.length > 0 ? (
            <p className="mt-2 flex flex-wrap gap-1">
              {selectedLabels.map((label) => (
                <span key={label} className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                  {label}
                </span>
              ))}
            </p>
          ) : (
            <p className="mt-2">لسه مفيش حاجة متحددة.</p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm leading-6 font-semibold text-ink">2. اختيار واحد جوه React Hook Form</h2>
          <p className="mt-1 text-[12px] text-muted">الشجرة بترجع id القسم، والفورم بيحتفظ بيه.</p>
        </div>

        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <TreeView
              data={categoryTree}
              variant={variant}
              selectionMode="single"
              defaultExpandedIds={['electronics', 'appliances']}
              selectedIds={field.value ? [field.value] : []}
              onSelectionChange={(payload) => field.onChange(payload.selectedIds[0] ?? '')}
              ariaLabel="اختيار قسم"
            />
          )}
        />

        <div className="rounded-xl border border-line bg-surface p-3 text-[12px] text-muted">
          قيمة الحقل <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-ink">category</code>:{' '}
          <span className="font-semibold text-ink">{pickedCategory || '(فاضي)'}</span>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm leading-6 font-semibold text-ink">3. بحث + تحميل أولاد عند الطلب</h2>
          <p className="mt-1 text-[12px] text-muted">
            الأولاد بتتحمّل أول ما تفتح، ولو التحميل فشل بيظهر صف خطأ فيه إعادة محاولة.
          </p>
        </div>

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="ابحث في الشجرة..."
          className="h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-brand/40 focus:outline-none sm:max-w-72"
        />

        <TreeView
          data={searchTree}
          variant={variant}
          selectionMode="multiple"
          searchValue={search}
          loadChildren={loadChildren}
          ariaLabel="شجرة المخزن"
        />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm leading-6 font-semibold text-ink">4. تعديل + سحب وإفلات</h2>
          <p className="mt-1 text-[12px] text-muted">
            دبل كليك أو F2 للتعديل، والقائمة بتضيف فرع أو تحذف، واسحب صف وافلته قبل/بعد/جوه صف تاني.
          </p>
        </div>

        <TreeView
          data={editableTree}
          variant={variant}
          selectionMode="multiple"
          draggable
          defaultExpandedIds={['electronics']}
          onRename={(id, label) => setEditableTree((prev) => renameNode(prev, id, label))}
          onAddChild={(parentId) => {
            newNodeSeq += 1
            const id = `new-${newNodeSeq}`
            setEditableTree((prev) => addChildNode(prev, parentId, { id, label: 'فرع جديد' }))
            return id
          }}
          onDelete={(id) => setEditableTree((prev) => removeNode(prev, id))}
          onMove={(payload: TreeMovePayload) => setEditableTree((prev) => moveNode(prev, payload))}
          ariaLabel="شجرة قابلة للتعديل"
        />
      </section>

      <p className="text-[11px] text-muted">
        الشكل الحالي: {variants.find((option) => option.id === variant)?.label} · السحب بيستخدم HTML5 الأصلي بدون أي مكتبة.
      </p>
    </div>
  )
}

export default TreeViewPage

export type { DropPosition }