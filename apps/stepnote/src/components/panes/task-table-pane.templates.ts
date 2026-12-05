/**
 * TaskTablePane テンプレートファサード
 *
 * 既存の import 互換性を維持しつつ、型定義・フィルタ・セル・行テンプレートを再エクスポートする。
 */
export type {
  ActiveEditCell,
  TagPopoverMode,
  TaskTableEditableField,
  TaskTableTemplatesParams,
} from "./task-table-pane.types.js";

export {
  renderSelectionFeedbackBar,
  renderTaskTableFilters,
  renderTaskTableHeader,
} from "./task-table-filters.templates.js";

export {
  renderTaskTableHeaderRow,
  renderTaskTableRow,
} from "./task-table-row.templates.js";
