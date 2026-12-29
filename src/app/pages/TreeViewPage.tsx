import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Search } from "lucide-react";
import {
  Archive,
  BookOpen,
  Boxes,
  Headphones,
  Home,
  Laptop,
  Moon,
  PenTool,
  Shirt,
  Smartphone,
  Snowflake,
  Sun,
  WashingMachine,
} from "lucide-react";
import { Button } from "@/shared/components/ui/Button/Button";
import { Input } from "@/shared/components/ui/Form/inputs/Input";
import { Switch } from "@/shared/components/ui/Form/inputs/Switch";
import { TreeView } from "@/shared/components/ui/TreeView";
import type {
  SelectionMode,
  TreeNode,
  TreeSelectionPayload,
  TreeVariant,
} from "@/shared/components/ui/TreeView";
import { cn } from "@/shared/lib/cn";

const num = (value: number) => new Intl.NumberFormat("ar-EG").format(value);

const initialTree: TreeNode[] = [
  {
    id: "electronics",
    label: "إلكترونيات",
    icon: <Laptop className="size-4" />,
    badge: num(128),
    children: [
      {
        id: "phones",
        label: "موبايلات وتابلت",
        icon: <Smartphone className="size-4" />,
        badge: num(24),
        children: [
          { id: "android", label: "أندرويد", badge: num(18) },
          { id: "iphone", label: "آيفون", badge: num(6) },
        ],
      },
      {
        id: "laptops",
        label: "لابتوبات",
        icon: <Laptop className="size-4" />,
        badge: num(12),
        children: [
          { id: "business-laptops", label: "لابتوبات أعمال", badge: num(7) },
          { id: "gaming-laptops", label: "لابتوبات ألعاب", badge: num(5) },
        ],
      },
      {
        id: "headphones",
        label: "سماعات",
        icon: <Headphones className="size-4" />,
        badge: num(32),
      },
    ],
  },
  {
    id: "appliances",
    label: "أجهزة منزلية",
    icon: <Home className="size-4" />,
    badge: num(54),
    children: [
      {
        id: "fridges",
        label: "ثلاجات",
        icon: <Boxes className="size-4" />,
        badge: num(9),
        children: [
          { id: "fridges-small", label: "ثلاجات صغيرة", badge: num(4) },
          { id: "fridges-large", label: "ثلاجات كبيرة", badge: num(5) },
        ],
      },
      {
        id: "washers",
        label: "غسالات",
        icon: <WashingMachine className="size-4" />,
        badge: num(11),
      },
      {
        id: "ac",
        label: "مكيفات (موقوفة مؤقتًا)",
        icon: <Snowflake className="size-4" />,
        badge: num(14),
        disabled: true,
      },
    ],
  },
  {
    id: "fashion",
    label: "أزياء",
    icon: <Shirt className="size-4" />,
    badge: num(76),
    children: [
      {
        id: "men",
        label: "رجالي",
        badge: num(30),
        children: [
          { id: "shirts", label: "قمصان", badge: num(12) },
          { id: "shoes", label: "أحذية", badge: num(18) },
        ],
      },
      {
        id: "women",
        label: "حريمي",
        badge: num(34),
        children: [
          { id: "dresses", label: "فساتين", badge: num(20) },
          { id: "bags", label: "حقائب", badge: num(14) },
        ],
      },
    ],
  },
  {
    id: "office",
    label: "مستلزمات مكتبية",
    icon: <BookOpen className="size-4" />,
    badge: num(21),
    children: [
      {
        id: "pens",
        label: "أقلام",
        icon: <PenTool className="size-4" />,
        badge: num(8),
      },
      { id: "notebooks", label: "دفاتر", badge: num(7) },
      { id: "paper", label: "أوراق طباعة", badge: num(6), disabled: true },
    ],
  },
  {
    id: "archive",
    label: "مخزن الأرشيف",
    icon: <Archive className="size-4" />,
    meta: { hasChildren: true },
  },
];

const lazyChildren: Record<string, TreeNode[]> = {
  archive: [
    { id: "archive-2025", label: "أرشيف 2025", badge: num(48) },
    { id: "archive-2024", label: "أرشيف 2024", badge: num(31) },
    { id: "archive-old", label: "أرشيف أقدم", badge: num(12) },
  ],
};

const formTree: TreeNode[] = [
  {
    id: "electronics",
    label: "إلكترونيات",
    icon: <Laptop className="size-4" />,
    children: [
      {
        id: "phones",
        label: "موبايلات وتابلت",
        icon: <Smartphone className="size-4" />,
        children: [
          { id: "android", label: "أندرويد" },
          { id: "iphone", label: "آيفون" },
        ],
      },
      {
        id: "headphones",
        label: "سماعات",
        icon: <Headphones className="size-4" />,
      },
    ],
  },
  {
    id: "appliances",
    label: "أجهزة منزلية",
    icon: <Home className="size-4" />,
    children: [
      { id: "fridges", label: "ثلاجات", icon: <Boxes className="size-4" /> },
      {
        id: "washers",
        label: "غسالات",
        icon: <WashingMachine className="size-4" />,
      },
    ],
  },
];

const variants: { id: TreeVariant; label: string }[] = [
  { id: "guide", label: "دليل كلاسيكي" },
  { id: "cards", label: "بطاقات متداخلة" },
  { id: "compact", label: "كومباكت احترافي" },
];

const modes: { id: SelectionMode; label: string }[] = [
  { id: "off", label: "بدون" },
  { id: "single", label: "فردي" },
  { id: "multiple", label: "متعدد" },
  { id: "checkbox", label: "checkbox" },
];

/* ---------- أدوات الصفحة: هي اللي بتملك الداتا ---------- */

let newNodeSeq = 0;

function renameNode(nodes: TreeNode[], id: string, label: string): TreeNode[] {
  return nodes.map((node) =>
    node.id === id
      ? { ...node, label }
      : node.children
        ? { ...node, children: renameNode(node.children, id, label) }
        : node,
  );
}

function removeNode(nodes: TreeNode[], id: string): TreeNode[] {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) =>
      node.children
        ? { ...node, children: removeNode(node.children, id) }
        : node,
    );
}

function findNode(nodes: TreeNode[], id: string): TreeNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNode(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function addChildNode(
  nodes: TreeNode[],
  parentId: string,
  child: TreeNode,
): TreeNode[] {
  return nodes.map((node) => {
    if (node.id === parentId)
      return { ...node, children: [...(node.children ?? []), child] };
    if (node.children)
      return {
        ...node,
        children: addChildNode(node.children, parentId, child),
      };
    return node;
  });
}

function moveNode(
  nodes: TreeNode[],
  {
    dragId,
    targetId,
    position,
  }: {
    dragId: string;
    targetId: string;
    position: "before" | "after" | "inside";
  },
): TreeNode[] {
  if (dragId === targetId) return nodes;
  const dragged = findNode(nodes, dragId);
  if (!dragged) return nodes;

  const without = removeNode(nodes, dragId);
  const insert = (list: TreeNode[]): TreeNode[] => {
    const out: TreeNode[] = [];
    for (const node of list) {
      if (node.id === targetId) {
        if (position === "inside") {
          out.push({ ...node, children: [...(node.children ?? []), dragged] });
          continue;
        }
        if (position === "before") {
          out.push(dragged, node);
          continue;
        }
        out.push(node, dragged);
        continue;
      }
      out.push(
        node.children ? { ...node, children: insert(node.children) } : node,
      );
    }
    return out;
  };

  const next = insert(without);
  return findNode(next, dragId) ? next : nodes;
}

/* ---------- عناصر صغيرة ---------- */

function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      className="flex flex-wrap gap-1 rounded-xl border border-line bg-surface p-1"
      role="group"
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            "cursor-pointer rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
            value === option.id
              ? "bg-brand-solid text-white"
              : "text-muted hover:bg-surface-2 hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- الصفحة ---------- */

export function TreeViewPage() {
  const [variant, setVariant] = useState<TreeVariant>("guide");
  const [mode, setMode] = useState<SelectionMode>("checkbox");
  const [editing, setEditing] = useState(true);
  const [dnd, setDnd] = useState(true);
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  const [search, setSearch] = useState("");

  const [tree, setTree] = useState<TreeNode[]>(initialTree);
  const [expandedIds, setExpandedIds] = useState<string[]>([
    "electronics",
    "fashion",
  ]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selection, setSelection] = useState<TreeSelectionPayload>({
    selectedIds: [],
    indeterminateIds: [],
    checkedIds: [],
  });

  const { control, watch } = useForm<{ category: string }>({
    defaultValues: { category: "" },
  });
  const pickedCategory = watch("category");

  const labelsById = useMemo(() => {
    const map = new Map<string, string>();
    const walk = (nodes: TreeNode[]) => {
      for (const node of nodes) {
        map.set(node.id, node.label);
        if (node.children) walk(node.children);
      }
    };
    walk(tree);
    return map;
  }, [tree]);

  const loadChildren = (node: TreeNode): Promise<TreeNode[]> =>
    new Promise((resolve) => {
      window.setTimeout(() => resolve(lazyChildren[node.id] ?? []), 800);
    });

  const changeMode = (next: SelectionMode) => {
    setMode(next);
    if (next === "single" || next === "off") {
      const keep = next === "single" ? selectedIds.slice(0, 1) : [];
      setSelectedIds(keep);
      setSelection({
        selectedIds: keep,
        checkedIds: keep,
        indeterminateIds: [],
      });
    }
  };

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg leading-7 font-semibold text-ink">
            شجرة العقد (TreeView)
          </h1>
          <p className="mt-1 text-[13px] leading-6 text-muted">
            شجرة واحدة فيها كل حاجة شغالة مع بعض: تحديد بالـ cascade، بحث،
            تعديل، إجراءات، سحب وإفلات، وتحميل عند الطلب.
          </p>
        </div>
      </header>

      <section className="inline-flex w-fit max-w-full flex-col gap-2 rounded-2xl border border-line bg-surface p-2">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            options={variants}
            value={variant}
            onChange={setVariant}
            label="شكل الشجرة"
          />
          <div className="w-56">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث في الشجرة..."
              icon={<Search className="size-4" />}
              aria-label="بحث في الشجرة"
              className="h-9"
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleTheme}
            icon={
              dark ? <Sun className="size-4" /> : <Moon className="size-4" />
            }
          >
            {dark ? "نهاري" : "ليلي"}
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Segmented
            options={modes}
            value={mode}
            onChange={changeMode}
            label="نوع التحديد"
          />
          <Switch
            id="tv-editing"
            checked={editing}
            onChange={(event) => setEditing(event.target.checked)}
            label="تعديل وإجراءات"
          />
          <Switch
            id="tv-dnd"
            checked={dnd}
            onChange={(event) => setDnd(event.target.checked)}
            label="سحب وإفلات"
          />
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,44rem)_17rem]">
        <section className="space-y-3">
          <TreeView
            data={tree}
            variant={variant}
            selectionMode={mode}
            expandedIds={expandedIds}
            onExpandedChange={setExpandedIds}
            selectedIds={selectedIds}
            onSelectionChange={(payload) => {
              setSelection(payload);
              setSelectedIds(payload.selectedIds);
            }}
            searchValue={search}
            loadChildren={loadChildren}
            draggable={dnd}
            onMove={(payload) => setTree((prev) => moveNode(prev, payload))}
            onRename={
              editing
                ? (id, label) => setTree((prev) => renameNode(prev, id, label))
                : undefined
            }
            onDelete={
              editing
                ? (id) => setTree((prev) => removeNode(prev, id))
                : undefined
            }
            onAddChild={
              editing
                ? (parentId) => {
                    newNodeSeq += 1;
                    const id = `new-${newNodeSeq}`;
                    setTree((prev) =>
                      addChildNode(prev, parentId, { id, label: "فرع جديد" }),
                    );
                    return id;
                  }
                : undefined
            }
            ariaLabel="شجرة الأقسام"
          />

          <div className="rounded-xl border border-line bg-surface p-3 text-[12px] leading-6 text-muted">
            <p>
              محدد فعليًا:{" "}
              <span className="font-semibold text-ink">
                {selection.selectedIds.length}
              </span>{" "}
              · العلَم متحدد على:{" "}
              <span className="font-semibold text-ink">
                {selection.checkedIds.length}
              </span>{" "}
              · نص متحدد:{" "}
              <span className="font-semibold text-ink">
                {selection.indeterminateIds.length}
              </span>{" "}
              · النوع:{" "}
              <span className="font-semibold text-ink">
                {modes.find((option) => option.id === mode)?.label}
              </span>
            </p>
            <p className="mt-1 break-all">
              <span className="font-semibold text-ink">ids: </span>
              {selection.selectedIds.length > 0
                ? selection.selectedIds.join(" , ")
                : "(فاضي)"}
            </p>
            {selection.selectedIds.length > 0 ? (
              <p className="mt-2 flex flex-wrap gap-1">
                {selection.selectedIds.slice(0, 8).map((id) => (
                  <span
                    key={id}
                    className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand"
                  >
                    {labelsById.get(id) ?? id}
                  </span>
                ))}
                {selection.selectedIds.length > 8 ? (
                  <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted">
                    و{selection.selectedIds.length - 8} كمان
                  </span>
                ) : null}
              </p>
            ) : null}
          </div>
        </section>

        <aside className="space-y-2 self-start rounded-2xl border border-line bg-surface p-3">
          <h2 className="text-sm leading-6 font-semibold text-ink">
            جوه React Hook Form
          </h2>
          <p className="text-[11.5px] leading-5 text-muted">
            نفس المكوّن بـ selectionMode="single" جوه Controller.
          </p>

          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <TreeView
                data={formTree}
                variant={variant === "cards" ? "cards" : "guide"}
                selectionMode="single"
                defaultExpandedIds={["electronics"]}
                selectedIds={field.value ? [field.value] : []}
                onSelectionChange={(payload) =>
                  field.onChange(payload.selectedIds[0] ?? "")
                }
                ariaLabel="اختيار قسم"
              />
            )}
          />

          <p className="text-[11.5px] leading-5 text-muted">
            قيمة الحقل{" "}
            <code className="rounded bg-surface-2 px-1 font-mono text-ink">
              category
            </code>
            :{" "}
            <span className="font-semibold text-ink">
              {pickedCategory || "(فاضي)"}
            </span>
          </p>
        </aside>
      </div>
    </div>
  );
}

export default TreeViewPage;