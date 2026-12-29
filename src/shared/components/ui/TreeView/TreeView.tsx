import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog/ConfirmDialog";
import { cn } from "@/shared/lib/cn";
import { TreeLoadErrorRow, TreeRow, treeListClass } from "./TreeRow";
import { useTreeState } from "./useTreeState";
import type {
  DropPosition,
  TreeLabels,
  TreeNode,
  TreeVariant,
  TreeViewProps,
} from "./types";

const defaultLabels: TreeLabels = {
  emptySearch: "مفيش نتائج",
  loadError: "تعذر التحميل - حاول تاني",
  retry: "إعادة المحاولة",
  addChild: "إضافة فرع",
  rename: "إعادة تسمية",
  remove: "حذف",
  confirmRemove: "حذف",
  cancel: "إلغاء",
  deleteTitle: "حذف العقدة",
  deleteDescription: "العقدة وكل اللي تحتها هيتشالوا من الشجرة.",
  actions: "إجراءات العقدة",
  loading: "بيتحمل...",
  editHint: "Enter للحفظ، Escape للإلغاء",
};

const containerClass: Record<TreeVariant, string> = {
  guide: "rounded-2xl border border-line bg-surface",
  cards: "rounded-2xl border border-line bg-surface-2/40",
  compact: "rounded-xl border border-line bg-surface",
};

export function TreeView({
  data,
  variant = "guide",
  selectionMode = "multiple",
  expandedIds,
  defaultExpandedIds,
  onExpandedChange,
  selectedIds,
  defaultSelectedIds,
  onSelectionChange,
  searchValue = "",
  emptySearchLabel,
  onRename,
  onAddChild,
  onDelete,
  draggable = false,
  onMove,
  loadChildren,
  storageKey,
  labels,
  ariaLabel,
  className,
}: TreeViewProps) {
  const text: TreeLabels = { ...defaultLabels, ...labels };

  const state = useTreeState({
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
  });

  const { rows, index, selection, expandedSet } = state;

  const containerRef = useRef<HTMLDivElement>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingEditId, setPendingEditId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TreeNode | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    id: string;
    position: DropPosition;
  } | null>(null);

  const activeId =
    focusedId && rows.some((row) => row.id === focusedId)
      ? focusedId
      : (rows[0]?.id ?? null);
  const canEdit = Boolean(onRename || onAddChild || onDelete);

  // العقدة الجديدة بعد "إضافة فرع" بتدخل التعديل أول ما تظهر في الشجرة
  useEffect(() => {
    if (!pendingEditId) return;
    if (!rows.some((row) => row.id === pendingEditId)) return;
    setEditingId(pendingEditId);
    setPendingEditId(null);
  }, [pendingEditId, rows]);

  // لو الصف اللي في وضع التعديل اتشال، بنقفل التعديل
  useEffect(() => {
    if (editingId && !index.has(editingId)) setEditingId(null);
  }, [editingId, index]);

  const focusRow = (id: string | null) => {
    setFocusedId(id);
    if (!id) return;
    window.requestAnimationFrame(() => {
      const element = containerRef.current?.querySelector<HTMLElement>(
        `[data-tree-row-id="${id}"]`,
      );
      element?.focus();
      element?.scrollIntoView({ block: "nearest" });
    });
  };

  const moveFocus = (delta: number) => {
    if (!activeId) return;
    const at = rows.findIndex((row) => row.id === activeId);
    const next = rows[Math.min(Math.max(at + delta, 0), rows.length - 1)];
    if (next) focusRow(next.id);
  };

  const startEdit = (id: string) => {
    if (!onRename) return;
    const entry = index.get(id);
    if (!entry || entry.node.disabled) return;
    setEditingId(id);
    focusRow(id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
    if (!activeId) return;

    const at = rows.findIndex((row) => row.id === activeId);
    const row = rows[at];
    if (!row) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveFocus(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveFocus(-1);
        break;
      case "ArrowRight":
        // منطقي مش بصري: ArrowRight دايمًا "أعمق"، في RTL و LTR
        event.preventDefault();
        if (row.hasChildren && !row.expanded) state.toggleExpand(row.id);
        else if (row.expanded) {
          const child = rows[at + 1];
          if (child && child.parentId === row.id) focusRow(child.id);
        }
        break;
      case "ArrowLeft":
        event.preventDefault();
        if (row.hasChildren && row.expanded) state.toggleExpand(row.id);
        else if (row.parentId) focusRow(row.parentId);
        break;
      case "Enter":
        event.preventDefault();
        state.toggleSelect(row.id);
        break;
      case " ":
        event.preventDefault();
        state.toggleSelect(row.id);
        break;
      case "F2":
        event.preventDefault();
        startEdit(row.id);
        break;
      case "Delete":
        if (!onDelete || row.disabled) break;
        event.preventDefault();
        setDeleteTarget(row.node);
        break;
      default:
        break;
    }
  };

  const canDropOn = (targetId: string) => {
    if (!draggable || !dragId || dragId === targetId) return false;
    const entry = index.get(targetId);
    if (!entry || entry.node.disabled) return false;
    // ممنوع تفلت عقدة جوه نفسها أو جوه حد من أولادها
    return !entry.ancestorIds.includes(dragId);
  };

  const emptySearch = state.searching && rows.length === 0;

  return (
    <div
      ref={containerRef}
      role="tree"
      aria-label={ariaLabel}
      aria-multiselectable={
        selectionMode === "multiple" || selectionMode === "checkbox"
          ? true
          : undefined
      }
      onKeyDown={handleKeyDown}
      onDragEnd={() => {
        setDragId(null);
        setDropTarget(null);
      }}
      className={cn(
        containerClass[variant],
        treeListClass[variant],
        "select-none",
        className,
      )}
    >
      {emptySearch ? (
        <p className="px-3 py-6 text-center text-[13px] text-muted">
          {emptySearchLabel ?? text.emptySearch}
        </p>
      ) : null}

      {rows.map((row) => {
        const checkState = selection.state.get(row.id) ?? "unchecked";
        return (
          <div key={row.id}>
            <TreeRow
              row={row}
              variant={variant}
              selectionMode={selectionMode}
              checkState={checkState}
              focused={row.id === activeId}
              editing={editingId === row.id}
              dragging={dragId === row.id}
              dropPosition={
                dropTarget?.id === row.id ? dropTarget.position : null
              }
              loading={state.loadingIds.has(row.id)}
              searchValue={state.searching ? searchValue : ""}
              labels={text}
              canDrag={draggable}
              canEdit={canEdit}
              onToggleExpand={() => state.toggleExpand(row.id)}
              onSelect={() => state.toggleSelect(row.id)}
              onFocusRow={() => setFocusedId(row.id)}
              onStartEdit={() => startEdit(row.id)}
              onCommitEdit={(label) => {
                setEditingId(null);
                onRename?.(row.id, label);
              }}
              onCancelEdit={() => setEditingId(null)}
              onAddChild={() => {
                const newId = onAddChild?.(row.id);
                if (typeof newId === "string") setPendingEditId(newId);
                if (!expandedSet.has(row.id)) state.toggleExpand(row.id);
              }}
              onAskDelete={() => setDeleteTarget(row.node)}
              onDragStartRow={(event) => {
                if (!draggable || row.disabled) {
                  event.preventDefault();
                  return;
                }
                event.dataTransfer.setData("text/plain", row.id);
                event.dataTransfer.effectAllowed = "move";
                setDragId(row.id);
              }}
              onDragEndRow={() => {
                setDragId(null);
                setDropTarget(null);
              }}
              onDragOverRow={(event, position) => {
                if (!canDropOn(row.id)) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                if (
                  dropTarget?.id !== row.id ||
                  dropTarget.position !== position
                ) {
                  setDropTarget({ id: row.id, position });
                }
              }}
              onDragLeaveRow={() => {
                if (dropTarget?.id === row.id) setDropTarget(null);
              }}
              onDropRow={(event, position) => {
                event.preventDefault();
                if (canDropOn(row.id) && dragId) {
                  onMove?.({ dragId, targetId: row.id, position });
                }
                setDragId(null);
                setDropTarget(null);
              }}
            />
            {state.failedIds.has(row.id) ? (
              <TreeLoadErrorRow
                depth={row.depth}
                labels={text}
                onRetry={() => state.retryLoad(row.id)}
              />
            ) : null}
          </div>
        );
      })}

      {/* نقطة الحذف الوحيدة: ConfirmDialog بتاع المشروع */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title={text.deleteTitle}
        description={
          deleteTarget
            ? `${text.deleteDescription} (${deleteTarget.label})`
            : undefined
        }
        confirmLabel={text.confirmRemove}
        cancelLabel={text.cancel}
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) onDelete?.(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}