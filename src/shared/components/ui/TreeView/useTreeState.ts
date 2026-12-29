import { useMemo, useState } from "react";
import type {
  NodeCheckState,
  SelectionMode,
  TreeNode,
  TreeRow,
  TreeSelectionPayload,
} from "./types";

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

export type TreeIndexEntry = {
  node: TreeNode;
  parentId: string | null;
  depth: number;
  ancestorIds: string[];
};

/** عقدة ليها أولاد؟ (أولاد محمّلة فعلاً أو meta.hasChildren للتحميل الكسول) */
export function nodeHasChildren(node: TreeNode): boolean {
  if ((node.children?.length ?? 0) > 0) return true;
  return node.meta?.hasChildren === true;
}

/** كل الـ ids اللي تحت العقدة (الأولاد وأولادهم). */
export function collectDescendantIds(node: TreeNode): string[] {
  const out: string[] = [];
  const walk = (list: TreeNode[]) => {
    for (const child of list) {
      out.push(child.id);
      if (child.children?.length) walk(child.children);
    }
  };
  walk(node.children ?? []);
  return out;
}

/** خريطة id -> (العقدة، الأب، العمق، الأسلاف) عشان البحث والتحديد والـ DnD. */
export function buildIndex(nodes: TreeNode[]): Map<string, TreeIndexEntry> {
  const index = new Map<string, TreeIndexEntry>();
  const walk = (
    list: TreeNode[],
    parentId: string | null,
    depth: number,
    ancestorIds: string[],
  ) => {
    for (const node of list) {
      index.set(node.id, { node, parentId, depth, ancestorIds });
      if (node.children?.length)
        walk(node.children, node.id, depth + 1, [...ancestorIds, node.id]);
    }
  };
  walk(nodes, null, 0, []);
  return index;
}

/** نتائج البحث: ids المطابقة + الأسلاف اللي لازم يفضلوا ظاهرين + الأسلاف اللي لازم يتفتحوا. */
export function collectSearchMatches(nodes: TreeNode[], query: string) {
  const keep = new Set<string>();
  const expand = new Set<string>();
  const matches = new Set<string>();
  const needle = query.trim().toLowerCase();
  if (!needle) return { keep, expand, matches };

  const walk = (list: TreeNode[]): boolean => {
    let found = false;
    for (const node of list) {
      const selfMatch = node.label.toLowerCase().includes(needle);
      const childFound = walk(node.children ?? []);
      if (selfMatch) matches.add(node.id);
      if (selfMatch || childFound) {
        keep.add(node.id);
        if (childFound) expand.add(node.id);
        found = true;
      }
    }
    return found;
  };

  walk(nodes);
  return { keep, expand, matches };
}

export type ComputedSelection = {
  state: Map<string, NodeCheckState>;
  checkedIds: string[];
  selectedIds: string[];
  indeterminateIds: string[];
};

/**
 * بيحسب حالة كل علَم مرة واحدة:
 * - العقدة المتحددة بتنزل بالتحميل لكل أولادها (cascade down).
 * - الأب بيتحدد لو كل أولاده المتاحين متحددين (aggregation up)، وبيبقى indeterminate لو جزء منهم.
 * - العقدة disabled مش بتتحدد ومابتتحسبش في جمع الأب.
 */
export function computeSelection(
  tree: TreeNode[],
  own: Set<string>,
  mode: SelectionMode,
): ComputedSelection {
  const state = new Map<string, NodeCheckState>();
  const checkedIds: string[] = [];
  const selectedIds: string[] = [];
  const indeterminateIds: string[] = [];

  if (mode === "off") {
    return { state, checkedIds, selectedIds, indeterminateIds };
  }

  if (mode !== "checkbox") {
    const walk = (list: TreeNode[]) => {
      for (const node of list) {
        if (own.has(node.id) && !node.disabled) {
          state.set(node.id, "checked");
          checkedIds.push(node.id);
          selectedIds.push(node.id);
        } else {
          state.set(node.id, "unchecked");
        }
        if (node.children?.length) walk(node.children);
      }
    };
    walk(tree);
    return { state, checkedIds, selectedIds, indeterminateIds };
  }

  const markSubtreeChecked = (node: TreeNode) => {
    if (node.disabled) {
      state.set(node.id, "unchecked");
      return;
    }
    state.set(node.id, "checked");
    checkedIds.push(node.id);
    selectedIds.push(node.id);
    for (const child of node.children ?? []) markSubtreeChecked(child);
  };

  const walk = (node: TreeNode): NodeCheckState | "ignored" => {
    const children = node.children ?? [];

    if (node.disabled) {
      state.set(node.id, "unchecked");
      for (const child of children) walk(child);
      return "ignored";
    }

    if (own.has(node.id)) {
      markSubtreeChecked(node);
      return "checked";
    }

    if (children.length === 0) {
      state.set(node.id, "unchecked");
      return "unchecked";
    }

    const childStates = children
      .map((child) => walk(child))
      .filter((result): result is NodeCheckState => result !== "ignored");

    if (
      childStates.length > 0 &&
      childStates.every((result) => result === "checked")
    ) {
      state.set(node.id, "checked");
      checkedIds.push(node.id);
      return "checked";
    }

    if (childStates.some((result) => result !== "unchecked")) {
      state.set(node.id, "indeterminate");
      indeterminateIds.push(node.id);
      return "indeterminate";
    }

    state.set(node.id, "unchecked");
    return "unchecked";
  };

  for (const node of tree) walk(node);

  return { state, checkedIds, selectedIds, indeterminateIds };
}

/* ------------------------------------------------------------------ */
/* localStorage (نفس أسلوب DataTablePro: بيتحمل أي JSON بايظ بهدوء)     */
/* ------------------------------------------------------------------ */

type PersistedTree = { expanded?: string[]; selected?: string[] };

function pickIds(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter((item): item is string => typeof item === "string");
}

export function readPersistedTree(key: string): PersistedTree {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return {};
    const record = parsed as Record<string, unknown>;
    return {
      expanded: pickIds(record.expanded),
      selected: pickIds(record.selected),
    };
  } catch {
    return {};
  }
}

function writePersistedTree(key: string | undefined, value: PersistedTree) {
  if (!key) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // لو التخزين مقفول، بنكمل عادي
  }
}

/* ------------------------------------------------------------------ */
/* hook                                                                */
/* ------------------------------------------------------------------ */

type UseTreeStateOptions = {
  data: TreeNode[];
  selectionMode: SelectionMode;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (payload: TreeSelectionPayload) => void;
  searchValue?: string;
  storageKey?: string;
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
};

export function useTreeState({
  data,
  selectionMode,
  expandedIds,
  defaultExpandedIds,
  onExpandedChange,
  selectedIds,
  defaultSelectedIds,
  onSelectionChange,
  searchValue,
  storageKey,
  loadChildren,
}: UseTreeStateOptions) {
  const [loadedChildren, setLoadedChildren] = useState<Map<string, TreeNode[]>>(
    () => new Map(),
  );
  const [loadingIds, setLoadingIds] = useState<Set<string>>(() => new Set());
  const [failedIds, setFailedIds] = useState<Set<string>>(() => new Set());

  const expandedControlled = expandedIds !== undefined;
  const selectedControlled = selectedIds !== undefined;

  const [internalExpanded, setInternalExpanded] = useState<Set<string>>(() => {
    const saved = storageKey
      ? readPersistedTree(storageKey).expanded
      : undefined;
    return new Set(saved ?? defaultExpandedIds ?? []);
  });
  const [internalSelected, setInternalSelected] = useState<Set<string>>(() => {
    const saved = storageKey
      ? readPersistedTree(storageKey).selected
      : undefined;
    return new Set(saved ?? defaultSelectedIds ?? []);
  });

  const expandedSet = useMemo(
    () => (expandedControlled ? new Set(expandedIds) : internalExpanded),
    [expandedControlled, expandedIds, internalExpanded],
  );
  const selectedSet = useMemo(
    () => (selectedControlled ? new Set(selectedIds) : internalSelected),
    [selectedControlled, selectedIds, internalSelected],
  );

  // الأولاد اللي اتجابت من loadChildren بتتحقن في الشجرة عشان التسطيح يشتغل عليها
  const tree = useMemo(() => {
    if (loadedChildren.size === 0) return data;
    const inject = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((node) => {
        const loaded = loadedChildren.get(node.id);
        const children = loaded ?? node.children;
        return children ? { ...node, children: inject(children) } : node;
      });
    return inject(data);
  }, [data, loadedChildren]);

  const index = useMemo(() => buildIndex(tree), [tree]);

  const search = useMemo(
    () => collectSearchMatches(tree, searchValue ?? ""),
    [tree, searchValue],
  );
  const searching = (searchValue ?? "").trim().length > 0;

  const rows = useMemo(() => {
    const out: TreeRow[] = [];
    const walk = (list: TreeNode[], depth: number, parentId: string | null) => {
      for (const node of list) {
        if (searching && !search.keep.has(node.id)) continue;
        const hasChildren = nodeHasChildren(node);
        const expanded =
          hasChildren &&
          (expandedSet.has(node.id) ||
            (searching && search.expand.has(node.id)));
        out.push({
          id: node.id,
          node,
          depth,
          parentId,
          hasChildren,
          expanded,
          disabled: Boolean(node.disabled),
        });
        if (hasChildren && expanded && node.children?.length)
          walk(node.children, depth + 1, node.id);
      }
    };
    walk(tree, 0, null);
    return out;
  }, [tree, expandedSet, search, searching]);

  const selection = useMemo(
    () => computeSelection(tree, selectedSet, selectionMode),
    [tree, selectedSet, selectionMode],
  );

  const persist = (nextExpanded: Set<string>, nextSelected: Set<string>) => {
    writePersistedTree(storageKey, {
      expanded: [...nextExpanded],
      selected: [...nextSelected],
    });
  };

  const ensureChildren = async (node: TreeNode) => {
    if (!loadChildren) return;
    if ((node.children?.length ?? 0) > 0) return;
    if (node.meta?.hasChildren !== true) return;
    if (loadedChildren.has(node.id) || loadingIds.has(node.id)) return;

    setLoadingIds((prev) => new Set(prev).add(node.id));
    setFailedIds((prev) => {
      if (!prev.has(node.id)) return prev;
      const next = new Set(prev);
      next.delete(node.id);
      return next;
    });

    try {
      const children = await loadChildren(node);
      setLoadedChildren((prev) => new Map(prev).set(node.id, children));
    } catch {
      setFailedIds((prev) => new Set(prev).add(node.id));
    } finally {
      setLoadingIds((prev) => {
        const next = new Set(prev);
        next.delete(node.id);
        return next;
      });
    }
  };

  const toggleExpand = (id: string) => {
    const entry = index.get(id);
    if (!entry) return;
    const node = entry.node;
    if (!nodeHasChildren(node)) return;

    const isOpen = expandedSet.has(id);
    const next = new Set(expandedSet);
    if (isOpen) next.delete(id);
    else next.add(id);

    if (!expandedControlled) setInternalExpanded(next);
    persist(next, selectedSet);
    onExpandedChange?.([...next]);

    if (!isOpen) void ensureChildren(node);
  };

  const setExpanded = (ids: string[]) => {
    const next = new Set(ids);
    if (!expandedControlled) setInternalExpanded(next);
    persist(next, selectedSet);
    onExpandedChange?.([...next]);
  };

  const toggleSelect = (id: string) => {
    if (selectionMode === "off") return;
    const entry = index.get(id);
    if (!entry || entry.node.disabled) return;

    let next: Set<string>;
    if (selectionMode === "single") {
      next = new Set([id]);
    } else if (selectionMode === "multiple") {
      next = new Set(selectedSet);
      if (next.has(id)) next.delete(id);
      else next.add(id);
    } else {
      next = new Set(selectedSet);
      const current = selection.state.get(id) ?? "unchecked";
      const descendants = collectDescendantIds(entry.node);
      if (current === "checked") {
        // شيل العقدة وكل اللي تحتها، وشيل الأسلاف كمان عشان يبقوا indeterminate بدل متحددين
        next.delete(id);
        for (const childId of descendants) next.delete(childId);
        for (const ancestorId of entry.ancestorIds) next.delete(ancestorId);
      } else {
        // ثبّت كل اللي تحت العقدة كتحديد صريح، عشان فك واحد منهم ميفكش الباقي
        next.add(id);
        for (const childId of descendants) {
          const child = index.get(childId)?.node;
          if (child && !child.disabled) next.add(childId);
        }
      }
    }

    if (!selectedControlled) setInternalSelected(next);
    persist(expandedSet, next);

    const computed = computeSelection(tree, next, selectionMode);
    onSelectionChange?.({
      selectedIds: computed.selectedIds,
      indeterminateIds: computed.indeterminateIds,
      checkedIds: computed.checkedIds,
    });
  };

  const retryLoad = (id: string) => {
    const entry = index.get(id);
    if (!entry) return;
    setFailedIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    void ensureChildren(entry.node);
  };

  return {
    tree,
    index,
    rows,
    searching,
    matches: search.matches,
    expandedSet,
    toggleExpand,
    setExpanded,
    selection,
    selectedSet,
    toggleSelect,
    loadingIds,
    failedIds,
    retryLoad,
  };
}

export type UseTreeStateReturn = ReturnType<typeof useTreeState>;
