import type { SearchInputEventDetail } from "@shared/components/search-input";
import type { LabelRecord } from "@/db/models/navigation.model";
import type { TagRecord } from "@/db/models/tag.model";
import type { TaskStatusCode } from "@/types/domain/task-status.type";
import type {
  TaskTableFilterState,
  TaskTableRowViewModel,
  TaskTableSortKey,
  TaskTableSortState,
} from "@/types";

/** 一覧テーブルでインライン編集可能なセル種別 */
export type TaskTableEditableField = "status" | "label" | "dueDate" | "tags";

/** タグセル編集開始時のポップオーバー種別 */
export type TagPopoverMode = "add" | "overflow";

/** 現在編集中のセル識別子 */
export interface ActiveEditCell {
  taskId: number;
  field: TaskTableEditableField;
  tagPopoverMode?: TagPopoverMode;
}

/** TaskTablePane テンプレート描画用パラメーター */
export interface TaskTableTemplatesParams {
  rows: readonly TaskTableRowViewModel[];
  labels: readonly LabelRecord[];
  tags: readonly TagRecord[];
  availableFiscalYears: readonly number[];
  filter: Readonly<TaskTableFilterState>;
  sort: Readonly<TaskTableSortState>;
  selectedIds: ReadonlySet<number>;
  selectedCount: number;
  isAllFilteredSelected: boolean;
  isSomeFilteredSelected: boolean;
  hasLabels: boolean;
  activeEditCell: ActiveEditCell | null;
  onCreateTask: () => void;
  onKeywordInput: (e: CustomEvent<SearchInputEventDetail>) => void;
  onFiscalYearSelectChange: (e: Event) => void;
  onStatusToggle: (statusCode: TaskStatusCode) => void;
  onLabelSelectChange: (e: Event) => void;
  onTagSelectChange: (e: Event) => void;
  onDueSelectChange: (e: Event) => void;
  onResetFilters: () => void;
  onToggleSelectAll: () => void;
  onClearSelection: () => void;
  onSortClick: (key: TaskTableSortKey) => void;
  onToggleRowSelect: (taskId: number) => void;
  onBookmarkClick: (e: MouseEvent, taskId: number) => void;
  onOpenTask: (taskId: number) => void;
  onActivateCell: (
    taskId: number,
    field: TaskTableEditableField,
    tagPopoverMode?: TagPopoverMode,
  ) => void;
  onDeactivateCell: () => void;
  onEditPopupAfterHide: (e: Event) => void;
  onRowStatusUpdate: (taskId: number, statusCode: TaskStatusCode) => void;
  onRowLabelUpdate: (taskId: number, labelId: number) => void;
  onRowDueDateUpdate: (taskId: number, date: Date | null) => void;
  onRowTagsUpdate: (taskId: number, tagIds: number[]) => void;
}

/** ソート可能列の定義 */
export interface SortableColumnDef {
  readonly key: TaskTableSortKey;
  readonly label: string;
  readonly className: string;
}

/** 先頭側ソート列定義 */
export const PREFIX_SORT_COLUMNS: readonly SortableColumnDef[] = [
  { key: "id", label: "ID", className: "task-table-pane__th--id" },
  { key: "status", label: "状態", className: "task-table-pane__th--status" },
  { key: "label", label: "ラベル", className: "task-table-pane__th--label" },
  { key: "name", label: "タスク名", className: "task-table-pane__th--name" },
  { key: "dueDate", label: "期限日", className: "task-table-pane__th--due" },
];

/** 指定セルが現在編集アクティブ状態かを判定する */
export function isEditingCell(
  activeEditCell: ActiveEditCell | null,
  taskId: number,
  field: TaskTableEditableField,
): boolean {
  return (
    activeEditCell !== null &&
    activeEditCell.taskId === taskId &&
    activeEditCell.field === field
  );
}
