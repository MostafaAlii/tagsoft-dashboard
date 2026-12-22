import type { ReactNode } from "react";
export type TreeNode = {
  id: string;
  label: string;
  children?: TreeNode[];
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  meta?: Record<string, unknown>;
};
export type TreeVariant = "guide" | "cards" | "compact";
export type SelectionMode = "off" | "single" | "multiple" | "checkbox";
export type DropPosition = "before" | "after" | "inside";
export type TreeRow = {
  id: string;
  node: TreeNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
  disabled: boolean;
};

export type TreeSelectionPayload = {
  selectedIds: string[];
  indeterminateIds: string[];
  checkedIds: string[];
};

export type TreeMovePayload = {
  dragId: string;
  targetId: string;
  position: DropPosition;
};

export type TreeLabels = {
  emptySearch: string;
  loadError: string;
  retry: string;
  addChild: string;
  rename: string;
  remove: string;
  confirmRemove: string;
  cancel: string;
  actions: string;
  loading: string;
  editHint: string;
};

export type TreeViewProps = {
  data: TreeNode[];
  variant?: TreeVariant;
  selectionMode?: SelectionMode;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (payload: TreeSelectionPayload) => void;
  searchValue?: string;
  emptySearchLabel?: string;
  onRename?: (id: string, label: string) => void;
  onAddChild?: (parentId: string) => void;
  onDelete?: (id: string) => void;
  draggable?: boolean;
  onMove?: (payload: TreeMovePayload) => void;
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
  storageKey?: string;
  labels?: Partial<TreeLabels>;

  ariaLabel?: string;
  className?: string;
};

export type NodeCheckState = "checked" | "indeterminate" | "unchecked";
