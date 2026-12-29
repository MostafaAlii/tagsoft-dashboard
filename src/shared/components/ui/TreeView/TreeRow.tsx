import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import {
  Check,
  ChevronDown,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/shared/components/ui/Button/Button";
import {
  Dropdown,
  DropdownItem,
} from "@/shared/components/ui/Dropdown/Dropdown";
import { Spinner } from "@/shared/components/ui/Spinner/Spinner";
import { cn } from "@/shared/lib/cn";
import type {
  DropPosition,
  NodeCheckState,
  SelectionMode,
  TreeLabels,
  TreeRow as TreeRowData,
  TreeVariant,
} from "./types";

/* ------------------------------------------------------------------ */
/* ستايل الـ variants في مكان واحد                                     */
/* ------------------------------------------------------------------ */

export const treeListClass: Record<TreeVariant, string> = {
  guide: "p-1.5",
  cards: "space-y-1 p-2",
  compact: "p-0",
};

const rowBase =
  "group/row relative flex w-full items-center gap-1.5 text-start transition-colors outline-none";

export const treeRowClass: Record<TreeVariant, string> = {
  guide: cn(rowBase, "min-h-9 rounded-lg px-1.5 hover:bg-surface-2/70"),
  cards: cn(rowBase, "min-h-10 rounded-xl border border-line/60 px-2"),
  compact: cn(rowBase, "h-8 rounded-md px-1.5 hover:bg-surface-2/70"),
};

const indentWidth: Record<TreeVariant, string> = {
  guide: "w-[22px]",
  cards: "w-[18px]",
  compact: "w-3.5",
};

const cardSurface = [
  "bg-surface",
  "bg-surface-2",
  "bg-surface-2",
  "bg-surface-2",
];

function rowTone(variant: TreeVariant, selected: boolean, depth: number) {
  if (variant === "cards") {
    if (selected) return "border-brand bg-brand/6 text-ink";
    return cn(
      cardSurface[Math.min(depth, cardSurface.length - 1)],
      "border-line/60",
    );
  }
  if (variant === "compact") {
    return selected
      ? "bg-brand/10 text-ink before:absolute before:inset-y-0.5 before:start-0 before:w-[3px] before:rounded-full before:bg-brand"
      : "text-ink";
  }
  return selected ? "bg-brand/8 text-ink" : "text-ink";
}

/* ------------------------------------------------------------------ */
/* تمييز الجزء المطابق من البحث                                        */
/* ------------------------------------------------------------------ */

function HighlightedLabel({
  label,
  query,
  onSelected,
}: {
  label: string;
  query: string;
  onSelected: boolean;
}) {
  const needle = query.trim();
  if (!needle) return <>{label}</>;

  const lowerLabel = label.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const parts: ReactNode[] = [];
  let cursor = 0;
  let at = lowerLabel.indexOf(lowerNeedle);

  while (at !== -1) {
    if (at > cursor) parts.push(label.slice(cursor, at));
    parts.push(
      <mark
        key={`${at}-${label.slice(at, at + lowerNeedle.length)}`}
        className={cn(
          "rounded px-0.5 font-semibold",
          onSelected ? "bg-white/25 text-white" : "bg-brand/20 text-brand",
        )}
      >
        {label.slice(at, at + lowerNeedle.length)}
      </mark>,
    );
    cursor = at + lowerNeedle.length;
    at = lowerLabel.indexOf(lowerNeedle, cursor);
  }

  if (cursor < label.length) parts.push(label.slice(cursor));
  return <>{parts}</>;
}

/* ------------------------------------------------------------------ */
/* صف التحميل الفاشل                                                   */
/* ------------------------------------------------------------------ */

export function TreeLoadErrorRow({
  depth,
  labels,
  onRetry,
}: {
  depth: number;
  labels: TreeLabels;
  onRetry: () => void;
}) {
  return (
    <div
      className="flex items-center gap-2 py-1 text-[12px] text-red-600"
      role="alert"
    >
      <span style={{ paddingInlineStart: `${(depth + 1) * 14 + 20}px` }} />
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-semibold hover:bg-red-500/20"
      >
        {labels.loadError} · {labels.retry}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* الصف                                                               */
/* ------------------------------------------------------------------ */

export type TreeRowProps = {
  row: TreeRowData;
  variant: TreeVariant;
  selectionMode: SelectionMode;
  checkState: NodeCheckState;
  focused: boolean;
  editing: boolean;
  dragging: boolean;
  dropPosition: DropPosition | null;
  loading: boolean;
  searchValue: string;
  labels: TreeLabels;
  canDrag: boolean;
  canEdit: boolean;
  onToggleExpand: () => void;
  onSelect: () => void;
  onFocusRow: () => void;
  onStartEdit: () => void;
  onCommitEdit: (label: string) => void;
  onCancelEdit: () => void;
  onAddChild: () => void;
  onAskDelete: () => void;
  onDragStartRow: (event: DragEvent<HTMLDivElement>) => void;
  onDragEndRow: () => void;
  onDragOverRow: (
    event: DragEvent<HTMLDivElement>,
    position: DropPosition,
  ) => void;
  onDragLeaveRow: () => void;
  onDropRow: (event: DragEvent<HTMLDivElement>, position: DropPosition) => void;
};

export function TreeRow({
  row,
  variant,
  selectionMode,
  checkState,
  focused,
  editing,
  dragging,
  dropPosition,
  loading,
  searchValue,
  labels,
  canDrag,
  canEdit,
  onToggleExpand,
  onSelect,
  onFocusRow,
  onStartEdit,
  onCommitEdit,
  onCancelEdit,
  onAddChild,
  onAskDelete,
  onDragStartRow,
  onDragEndRow,
  onDragOverRow,
  onDragLeaveRow,
  onDropRow,
}: TreeRowProps) {
  const { node, depth, hasChildren, expanded, disabled } = row;
  const selected = checkState === "checked";
  const indeterminate = checkState === "indeterminate";
  const [draft, setDraft] = useState(node.label);
  const inputRef = useRef<HTMLInputElement>(null);
  const committed = useRef(false);

  useEffect(() => {
    if (!editing) return;
    setDraft(node.label);
    committed.current = false;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [editing, node.label]);

  const commit = () => {
    if (committed.current) return;
    committed.current = true;
    const next = draft.trim();
    if (next && next !== node.label) onCommitEdit(next);
    else onCancelEdit();
  };

  const positionFor = (event: DragEvent<HTMLDivElement>): DropPosition => {
    const rect = event.currentTarget.getBoundingClientRect();
    const offset = event.clientY - rect.top;
    if (offset < rect.height * 0.28) return "before";
    if (offset > rect.height * 0.72) return "after";
    return "inside";
  };

  const showActions = canEdit && !editing;

  return (
    <>
      <div
        role="treeitem"
        aria-level={depth + 1}
        aria-selected={selected}
        aria-expanded={hasChildren ? expanded : undefined}
        aria-disabled={disabled || undefined}
        aria-busy={loading || undefined}
        data-tree-row-id={node.id}
        data-state={
          selected ? "selected" : indeterminate ? "indeterminate" : undefined
        }
        data-focused={focused || undefined}
        data-drop={dropPosition ?? undefined}
        tabIndex={focused ? 0 : -1}
        draggable={canDrag && !editing}
        onClick={onFocusRow}
        onDoubleClick={() => {
          if (canEdit && !disabled) onStartEdit();
        }}
        onDragStart={onDragStartRow}
        onDragEnd={onDragEndRow}
        onDragOver={(event) => onDragOverRow(event, positionFor(event))}
        onDragLeave={onDragLeaveRow}
        onDrop={(event) => onDropRow(event, positionFor(event))}
        className={cn(
          treeRowClass[variant],
          rowTone(variant, selected, depth),
          variant === "cards" && depth > 0 && "border-s-2 border-s-brand/25",
          "focus:ring-2 focus:ring-brand/45 focus:ring-offset-0",
          dragging && "opacity-40",
          dropPosition === "inside" && "ring-2 ring-brand bg-brand/10",
          disabled && "cursor-not-allowed opacity-50",
          canDrag && !disabled && "cursor-grab active:cursor-grabbing",
        )}
      >
        {/* indentation منطقي: ps/ms بس، عشان RTL و LTR */}
        <span className="flex shrink-0 self-stretch" aria-hidden>
          {Array.from({ length: depth }).map((_, level) => (
            <span
              key={level}
              className={cn(
                "shrink-0 self-stretch",
                indentWidth[variant],
                variant === "guide" && "border-s border-muted/30",
              )}
            />
          ))}
        </span>

        {hasChildren ? (
          <button
            type="button"
            tabIndex={-1}
            aria-label={expanded ? "collapse" : "expand"}
            onClick={(event) => {
              event.stopPropagation();
              onToggleExpand();
            }}
            className={cn(
              "grid size-6 shrink-0 cursor-pointer place-items-center rounded text-muted hover:bg-surface-2 hover:text-ink",
              selected &&
                variant === "cards" &&
                "text-white/80 hover:bg-white/10 hover:text-white",
            )}
          >
            {loading ? (
              <Spinner size="sm" className="text-brand" />
            ) : (
              <ChevronDown
                className={cn(
                  "size-4 transition-transform rtl:-scale-x-100",
                  expanded && "rotate-180",
                )}
              />
            )}
          </button>
        ) : (
          <span className="size-6 shrink-0" aria-hidden />
        )}

        {selectionMode === "checkbox" ? (
          <label
            className="relative grid size-4 shrink-0 place-items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <input
              type="checkbox"
              aria-label={node.label}
              checked={selected}
              disabled={disabled}
              ref={(el) => {
                if (el) el.indeterminate = indeterminate;
              }}
              onChange={onSelect}
              className={cn(
                "size-4 cursor-pointer appearance-none rounded-[4px] border bg-surface transition-colors",
                "border-line checked:border-brand-solid checked:bg-brand-solid",
                "[&:indeterminate]:border-brand [&:indeterminate]:bg-brand/25",
                disabled && "cursor-not-allowed opacity-60",
              )}
            />
            {indeterminate ? (
              <Minus
                className="pointer-events-none absolute size-3 text-brand"
                strokeWidth={3}
              />
            ) : null}
            {selected ? (
              <Check
                className="pointer-events-none absolute size-3 text-white"
                strokeWidth={3}
              />
            ) : null}
          </label>
        ) : null}

        {variant !== "compact" && node.icon ? (
          <span
            className={cn(
              "grid size-5 shrink-0 place-items-center text-muted",
              selected && variant === "cards" && "text-white/90",
            )}
            aria-hidden
          >
            {node.icon}
          </span>
        ) : null}

        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commit();
              }
              if (event.key === "Escape") {
                event.preventDefault();
                committed.current = true;
                onCancelEdit();
              }
            }}
            onBlur={commit}
            className="h-7 min-w-0 flex-1 rounded-md border border-brand/50 bg-surface px-2 text-[13px] text-ink outline-none focus:border-brand"
          />
        ) : (
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-[13px] font-medium",
              selected && variant === "cards" && "font-semibold",
              disabled && "line-through",
            )}
            onClick={(event) => {
              event.stopPropagation();
              onFocusRow();
              onSelect();
            }}
            title={node.label}
          >
            <HighlightedLabel
              label={node.label}
              query={searchValue}
              onSelected={selected && variant === "cards"}
            />
          </span>
        )}

        {node.badge ? (
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums sm:ms-auto",
              variant === "compact"
                ? "bg-brand/10 font-mono text-brand"
                : "bg-surface-2 text-muted",
              selected && variant === "cards" && "bg-brand/10 text-brand",
            )}
          >
            {node.badge}
          </span>
        ) : null}

        {showActions ? (
          <div
            className={cn(
              "shrink-0 transition-opacity",
              "opacity-0 focus-within:opacity-100 group-hover/row:opacity-100",
              (focused || selected) && "opacity-100",
            )}
            onClick={(event) => event.stopPropagation()}
          >
            <Dropdown
              trigger={({ toggle }) => (
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={labels.actions}
                  data-tree-actions={node.id}
                  onClick={toggle}
                  className={cn(
                    "size-7 px-0",
                    selected &&
                      variant === "cards" &&
                      "text-white hover:bg-white/15",
                  )}
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              )}
            >
              <DropdownItem onClick={onAddChild}>
                <Plus className="size-3.5" /> {labels.addChild}
              </DropdownItem>
              <DropdownItem onClick={onStartEdit}>
                <Pencil className="size-3.5" /> {labels.rename}
              </DropdownItem>
              <DropdownItem danger onClick={onAskDelete}>
                <Trash2 className="size-3.5" /> {labels.remove}
              </DropdownItem>
            </Dropdown>
          </div>
        ) : null}

        {/* خط الإفلات 2px للـ before / after */}
        {dropPosition === "before" ? (
          <span
            className="pointer-events-none absolute inset-x-1 top-0 h-0.5 rounded-full bg-brand"
            aria-hidden
          />
        ) : null}
        {dropPosition === "after" ? (
          <span
            className="pointer-events-none absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-brand"
            aria-hidden
          />
        ) : null}
      </div>
    </>
  );
}