import type { ReactNode } from "react";

/** عقدة واحدة في الشجرة. children فاضية أو مش موجودة = عقدة ورقية. */
export type TreeNode = {
  id: string;
  label: string;
  children?: TreeNode[];
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  meta?: Record<string, unknown>;
};

/** الشكل البصري: دليل كلاسيكي / بطاقات متداخلة / كومباكت. */
export type TreeVariant = "guide" | "cards" | "compact";

/** طريقة التحديد. checkbox هي الوحيدة اللي بتعمل cascade و indeterminate. */
export type SelectionMode = "off" | "single" | "multiple" | "checkbox";

/** مكان الإفلات بالنسبة للصف اللي تحته. */
export type DropPosition = "before" | "after" | "inside";

/**
 * صف جاهز للرسم بعد تسطيح الشجرة.
 * بنرسم من المصفوفة دي مش بشكل متداخل، عشان الـ virtualization تبقى ممكنة بعدين.
 */
export type TreeRow = {
  id: string;
  node: TreeNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
  disabled: boolean;
};

/** اللي بيرجع من onSelectionChange. */
export type TreeSelectionPayload = {
  /** اللي المستخدم اختاره فعلاً (مع كل اللي نزل تحته بالـ cascade). */
  selectedIds: string[];
  /** آباء عندهم جزء من أولادهم متحددين بس مش كلهم. */
  indeterminateIds: string[];
  /** كل اللي العلَم بتاعه ظاهر متحدد، بما فيهم الآباء اللي اتحددوا لأن كل أولادهم متحددين. */
  checkedIds: string[];
};

/** اللي بيرجع من onMove بعد drag and drop. */
export type TreeMovePayload = {
  dragId: string;
  targetId: string;
  position: DropPosition;
};

/** النصوص القابلة للتغيير (كلها عربي افتراضيًا). */
export type TreeLabels = {
  emptySearch: string;
  loadError: string;
  retry: string;
  addChild: string;
  rename: string;
  remove: string;
  confirmRemove: string;
  cancel: string;
  deleteTitle: string;
  deleteDescription: string;
  actions: string;
  loading: string;
  editHint: string;
};

export type TreeViewProps = {
  data: TreeNode[];
  variant?: TreeVariant;
  selectionMode?: SelectionMode;

  /** الفتح: controlled لو مررت expandedIds، غير كده uncontrolled. */
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;

  /** التحديد: controlled لو مررت selectedIds، غير كده uncontrolled. */
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (payload: TreeSelectionPayload) => void;

  /** البحث: بيفلتر للنتائج وأسلافها، ويفتح الأسلاف، ويظلل الجزء المطابق. */
  searchValue?: string;
  emptySearchLabel?: string;

  /** التعديل. لو مش موجود، الإجراءات بتختفي. */
  onRename?: (id: string, label: string) => void;
  onAddChild?: (parentId: string) => void;
  onDelete?: (id: string) => void;

  /** السحب والإفلات (HTML5 أصلي، بدون مكتبة). */
  draggable?: boolean;
  onMove?: (payload: TreeMovePayload) => void;

  /** أولاد بتتحمّل عند الطلب للعقد اللي meta.hasChildren = true. */
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;

  /** حفظ الفتح والتحديد في localStorage. */
  storageKey?: string;

  /** اختياري: تغيير أي نص من نصوص الواجهة. */
  labels?: Partial<TreeLabels>;

  ariaLabel?: string;
  className?: string;
};

/** الحالة المحسوبة لعقدة واحدة في وضع الـ checkbox. */
export type NodeCheckState = "checked" | "indeterminate" | "unchecked";