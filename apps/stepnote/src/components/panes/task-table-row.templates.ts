import { html, nothing, type HTMLTemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import type {
  TaskTableRowViewModel,
  TaskTableSortKey,
  TaskTableSortState,
} from "@/types";
import {
  formatContactsSummary,
  formatContactsTooltip,
} from "@/utils/task-table.utils.js";
import {
  PREFIX_SORT_COLUMNS,
  type SortableColumnDef,
  type TaskTableTemplatesParams,
} from "./task-table-pane.types.js";
import {
  renderIssueStatusCell,
  renderRowSelectCell,
  renderTagCells,
  renderTaskDueCell,
  renderTaskLabelCell,
  renderTaskNameCell,
  renderTaskStatusCell,
} from "./task-table-cells.templates.js";

function renderSortHeaderButton(
  col: SortableColumnDef,
  sort: Readonly<TaskTableSortState>,
  onSortClick: (key: TaskTableSortKey) => void,
): HTMLTemplateResult {
  const isSorted = sort.key === col.key;
  const iconName = isSorted
    ? sort.direction === "asc"
      ? "angle-up-solid-full"
      : "angle-down-solid-full"
    : "arrows-up-down-solid-full";

  return html`
    <th class="task-table-pane__th ${col.className}">
      <button
        type="button"
        class="task-table-pane__sort-btn ${
          isSorted ? "task-table-pane__sort-btn--active" : ""
        }"
        @click=${() => onSortClick(col.key)}
      >
        <span>${col.label}</span>
        <wa-icon
          class="task-table-pane__sort-icon"
          library="my-icons"
          name=${iconName}
        ></wa-icon>
      </button>
    </th>
  `;
}

/**
 * テーブルヘッダー行（列順: チェックボックス | ID | 状態 | ラベル | タスク名 | 期限日 | 関係者 | タグ | Issue状態）を描画する。
 */
export function renderTaskTableHeaderRow(
  params: Pick<
    TaskTableTemplatesParams,
    | "sort"
    | "isAllFilteredSelected"
    | "isSomeFilteredSelected"
    | "onToggleSelectAll"
    | "onSortClick"
  >,
): HTMLTemplateResult {
  return html`
    <thead class="task-table-pane__thead">
      <tr class="task-table-pane__tr task-table-pane__tr--head">
        <th class="task-table-pane__th task-table-pane__th--select">
          <wa-checkbox
            class="task-table-pane__checkbox-all"
            aria-label="表示中のタスクをすべて選択"
            .checked=${live(params.isAllFilteredSelected)}
            .indeterminate=${params.isSomeFilteredSelected}
            @change=${params.onToggleSelectAll}
          ></wa-checkbox>
        </th>
        ${PREFIX_SORT_COLUMNS.map((col) =>
          renderSortHeaderButton(col, params.sort, params.onSortClick),
        )}
        <th class="task-table-pane__th task-table-pane__th--contacts">
          関係者
        </th>
        <th class="task-table-pane__th task-table-pane__th--tags">タグ</th>
        ${renderSortHeaderButton(
          {
            key: "issues",
            label: "Issue状態",
            className: "task-table-pane__th--issues",
          },
          params.sort,
          params.onSortClick,
        )}
      </tr>
    </thead>
  `;
}

/**
 * テーブルの1行を描画する。
 */
export function renderTaskTableRow(
  row: TaskTableRowViewModel,
  params: Pick<
    TaskTableTemplatesParams,
    | "labels"
    | "selectedIds"
    | "activeEditCell"
    | "onToggleRowSelect"
    | "onBookmarkClick"
    | "onOpenTask"
    | "onActivateCell"
    | "onDeactivateCell"
    | "onEditPopupAfterHide"
    | "onRowStatusUpdate"
    | "onRowLabelUpdate"
    | "onRowDueDateUpdate"
    | "onRowTagsUpdate"
  >,
): HTMLTemplateResult {
  const taskId = row.task.id ?? 0;
  const isSelected = params.selectedIds.has(taskId);
  const contactText = formatContactsSummary(row.task.contacts);
  const contactTooltip = formatContactsTooltip(row.task.contacts);

  return html`
    <tr
      class="task-table-pane__tr ${
        isSelected ? "task-table-pane__tr--selected" : ""
      }"
    >
      ${renderRowSelectCell(taskId, isSelected, params.onToggleRowSelect)}
      <td class="task-table-pane__td task-table-pane__td--id">#${taskId}</td>
      ${renderTaskStatusCell(row, params)} ${renderTaskLabelCell(row, params)}
      ${renderTaskNameCell(row, params.onBookmarkClick, params.onOpenTask)}
      ${renderTaskDueCell(row, params)}
      <td
        class="task-table-pane__td task-table-pane__td--contacts"
        title=${contactTooltip || nothing}
      >
        ${contactText}
      </td>
      ${renderTagCells(row, params)} ${renderIssueStatusCell(row)}
    </tr>
  `;
}
