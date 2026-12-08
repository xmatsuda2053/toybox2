import { html, nothing, type HTMLTemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { format } from "@shared/utils";
import type { DatePickerChangeEventDetail } from "@shared/components/datepicker-input";
import {
  TASK_STATUS_ICON_MAP,
  TASK_STATUS_LIST,
  TASK_STATUS_MAP,
  TASK_STATUS_TYPE_MAP,
} from "@/constants/task-status.constants.js";
import type { LabelRecord } from "@/db/models/navigation.model";
import type { TagRecord } from "@/db/models/tag.model";
import type { TaskStatusCode } from "@/types/domain/task-status.type";
import type { TaskTableRowViewModel } from "@/types";
import {
  resolveWaTagVariant,
  splitVisibleAndOverflowTags,
} from "@/utils/tag.utils.js";
import {
  isEditingCell,
  type TaskTableTemplatesParams,
} from "./task-table-pane.types.js";

/** タスク名（ブックマーク切替ボタン＋詳細遷移リンク）セルを描画する */
export function renderTaskNameCell(
  row: TaskTableRowViewModel,
  onBookmarkClick: (e: MouseEvent, taskId: number) => void,
  onOpenTask: (taskId: number) => void,
): HTMLTemplateResult {
  const taskId = row.task.id ?? 0;
  const isBookmarked = Boolean(row.task.bookmark);
  const label = isBookmarked ? "ブックマーク解除" : "ブックマーク追加";

  return html`
    <td class="task-table-pane__td task-table-pane__td--name">
      <div class="task-table-pane__name-cell">
        <button
          type="button"
          class="task-table-pane__bookmark-btn ${
            isBookmarked ? "task-table-pane__bookmark-btn--active" : ""
          }"
          aria-label=${label}
          title=${label}
          @click=${(e: MouseEvent) => onBookmarkClick(e, taskId)}
        >
          <wa-icon
            library="my-icons"
            name="bookmark-solid-full"
            class="task-table-pane__bookmark-icon"
          ></wa-icon>
        </button>
        <button
          type="button"
          class="task-table-pane__task-link"
          title=${row.task.name}
          @click=${() => onOpenTask(taskId)}
        >
          ${row.task.name}
        </button>
      </div>
    </td>
  `;
}

function renderPreviewTagPill(tag: TagRecord): HTMLTemplateResult {
  return html`
    <wa-tag
      class="task-table-pane__tag-pill stepnote-tag stepnote-tag--${tag.variant}"
      size="s"
      pill
      appearance="filled"
      variant=${resolveWaTagVariant(tag.variant)}
      title=${tag.description || tag.name}
    >
      ${tag.name}
    </wa-tag>
  `;
}

function renderTagOverflowButton(
  taskId: number,
  hiddenCount: number,
  onActivateCell: TaskTableTemplatesParams["onActivateCell"],
): HTMLTemplateResult | typeof nothing {
  if (hiddenCount <= 0) return nothing;
  return html`
    <button
      type="button"
      class="task-table-pane__tags-overflow"
      aria-label="すべてのタグを表示"
      @click=${(e: Event) => {
        e.stopPropagation();
        onActivateCell(taskId, "tags", "overflow");
      }}
    >
      +${hiddenCount}
    </button>
  `;
}

function renderTagPreview(
  row: TaskTableRowViewModel,
  taskId: number,
  onActivateCell: TaskTableTemplatesParams["onActivateCell"],
): HTMLTemplateResult {
  const { visibleTags, hiddenCount } = splitVisibleAndOverflowTags(row.tags);
  return html`
    <div class="task-table-pane__tags-preview">
      <button
        type="button"
        class="task-table-pane__inline-trigger task-table-pane__tags-trigger"
        aria-label="タグを追加・編集"
        @click=${(e: Event) => {
          e.stopPropagation();
          onActivateCell(taskId, "tags", "add");
        }}
      >
        <wa-icon
          library="my-icons"
          name="tags-solid-full"
          class="task-table-pane__tags-edit-icon"
        ></wa-icon>
      </button>
      <div
        class="task-table-pane__tags-list"
        @click=${(e: Event) => {
          e.stopPropagation();
          onActivateCell(taskId, "tags", "add");
        }}
      >
        ${visibleTags.map((tag) => renderPreviewTagPill(tag))}
        ${renderTagOverflowButton(taskId, hiddenCount, onActivateCell)}
      </div>
    </div>
  `;
}

/** タグ表示およびオンデマンド編集セルを描画する */
export function renderTagCells(
  row: TaskTableRowViewModel,
  params: Pick<
    TaskTableTemplatesParams,
    | "activeEditCell"
    | "onActivateCell"
    | "onEditPopupAfterHide"
    | "onRowTagsUpdate"
  >,
): HTMLTemplateResult {
  const taskId = row.task.id ?? 0;
  if (!isEditingCell(params.activeEditCell, taskId, "tags")) {
    return html`
      <td class="task-table-pane__td task-table-pane__td--tags">
        ${renderTagPreview(row, taskId, params.onActivateCell)}
      </td>
    `;
  }

  return html`
    <td class="task-table-pane__td task-table-pane__td--tags">
      <task-tag-bar
        class="task-table-pane__tag-bar task-table-pane__tag-bar--active"
        ?compact=${true}
        .targetTaskId=${taskId}
        .targetTagIds=${row.task.tagIds ?? []}
        @task-tag-ids-change=${(
          e: CustomEvent<{ taskId: number; tagIds: number[] }>,
        ) => {
          params.onRowTagsUpdate(taskId, e.detail?.tagIds ?? []);
        }}
        @wa-after-hide=${params.onEditPopupAfterHide}
      ></task-tag-bar>
    </td>
  `;
}

function renderStatusDropdownItem(
  s: (typeof TASK_STATUS_LIST)[number],
  statusCode: TaskStatusCode,
  canComplete: boolean,
): HTMLTemplateResult {
  const isDisabled = s.code === 9 && !canComplete;
  return html`
    <wa-dropdown-item
      value=${String(s.code)}
      type="checkbox"
      ?checked=${s.code === statusCode}
      ?disabled=${isDisabled}
    >
      <wa-icon
        slot="icon"
        library="my-icons"
        name=${TASK_STATUS_ICON_MAP[s.code]}
        class="task-table-pane__status-icon type-${TASK_STATUS_TYPE_MAP[s.code]}"
      ></wa-icon>
      ${s.labelJa}
    </wa-dropdown-item>
  `;
}

function renderStatusTriggerInner(
  statusCode: TaskStatusCode,
  labelJa: string,
): HTMLTemplateResult {
  return html`
    <span class="task-table-pane__inline-content">
      <wa-icon
        library="my-icons"
        name=${TASK_STATUS_ICON_MAP[statusCode]}
        class="task-table-pane__status-icon type-${TASK_STATUS_TYPE_MAP[statusCode]}"
      ></wa-icon>
      <span>${labelJa}</span>
    </span>
    <wa-icon
      library="my-icons"
      name="angle-down-solid-full"
      class="task-table-pane__inline-caret"
    ></wa-icon>
  `;
}

function renderStatusTrigger(
  taskId: number,
  statusCode: TaskStatusCode,
  labelJa: string,
  onActivateCell: TaskTableTemplatesParams["onActivateCell"],
): HTMLTemplateResult {
  return html`
    <button
      type="button"
      class="task-table-pane__inline-trigger task-table-pane__status-trigger"
      @click=${(e: Event) => {
        e.stopPropagation();
        onActivateCell(taskId, "status");
      }}
    >
      ${renderStatusTriggerInner(statusCode, labelJa)}
    </button>
  `;
}

function renderStatusDropdown(
  row: TaskTableRowViewModel,
  taskId: number,
  params: Pick<
    TaskTableTemplatesParams,
    "onDeactivateCell" | "onRowStatusUpdate"
  >,
): HTMLTemplateResult {
  const statusCode = row.task.statusCode;
  const statusDef = TASK_STATUS_MAP[statusCode];
  const canComplete = row.issuesDone >= row.issuesTotal;

  return html`
    <wa-dropdown
      class="task-table-pane__status-dropdown"
      placement="bottom-start"
      ?open=${true}
      @wa-select=${(e: CustomEvent<{ item?: { value?: string } }>) => {
        const val = e.detail?.item?.value;
        if (val !== undefined) {
          params.onRowStatusUpdate(taskId, Number(val) as TaskStatusCode);
        }
      }}
      @wa-after-hide=${(e: Event) => {
        if (e.target === e.currentTarget) {
          params.onDeactivateCell();
        }
      }}
    >
      <button
        type="button"
        slot="trigger"
        class="task-table-pane__inline-trigger task-table-pane__inline-trigger--active task-table-pane__status-trigger"
      >
        ${renderStatusTriggerInner(statusCode, statusDef.labelJa)}
      </button>
      ${TASK_STATUS_LIST.map((s) =>
        renderStatusDropdownItem(s, statusCode, canComplete),
      )}
    </wa-dropdown>
  `;
}

/** 状態表示およびドロップダウン編集セルを描画する */
export function renderTaskStatusCell(
  row: TaskTableRowViewModel,
  params: Pick<
    TaskTableTemplatesParams,
    | "activeEditCell"
    | "onActivateCell"
    | "onDeactivateCell"
    | "onRowStatusUpdate"
  >,
): HTMLTemplateResult {
  const taskId = row.task.id ?? 0;
  const statusCode = row.task.statusCode;
  const statusDef = TASK_STATUS_MAP[statusCode];
  const content = isEditingCell(params.activeEditCell, taskId, "status")
    ? renderStatusDropdown(row, taskId, params)
    : renderStatusTrigger(
        taskId,
        statusCode,
        statusDef.labelJa,
        params.onActivateCell,
      );

  return html`
    <td class="task-table-pane__td task-table-pane__td--status">${content}</td>
  `;
}

function renderLabelTriggerInner(labelText: string): HTMLTemplateResult {
  return html`
    <span class="task-table-pane__label-text">${labelText}</span>
    <wa-icon
      library="my-icons"
      name="angle-down-solid-full"
      class="task-table-pane__inline-caret"
    ></wa-icon>
  `;
}

function renderLabelTrigger(
  taskId: number,
  labelText: string,
  onActivateCell: TaskTableTemplatesParams["onActivateCell"],
): HTMLTemplateResult {
  return html`
    <button
      type="button"
      class="task-table-pane__inline-trigger task-table-pane__label-trigger"
      title=${labelText}
      @click=${(e: Event) => {
        e.stopPropagation();
        onActivateCell(taskId, "label");
      }}
    >
      ${renderLabelTriggerInner(labelText)}
    </button>
  `;
}

function renderLabelDropdownItem(
  label: LabelRecord,
  selectedLabelId: number | undefined,
): HTMLTemplateResult {
  return html`
    <wa-dropdown-item
      value=${String(label.id)}
      type="checkbox"
      ?checked=${label.id === selectedLabelId}
    >
      ${label.name}
    </wa-dropdown-item>
  `;
}

function renderLabelDropdown(
  row: TaskTableRowViewModel,
  taskId: number,
  labelText: string,
  params: Pick<
    TaskTableTemplatesParams,
    "labels" | "onDeactivateCell" | "onRowLabelUpdate"
  >,
): HTMLTemplateResult {
  return html`
    <wa-dropdown
      class="task-table-pane__label-dropdown"
      placement="bottom-start"
      ?open=${true}
      @wa-select=${(e: CustomEvent<{ item?: { value?: string } }>) => {
        const val = e.detail?.item?.value;
        if (val !== undefined) {
          const nextId = Number(val);
          if (!Number.isNaN(nextId)) {
            params.onRowLabelUpdate(taskId, nextId);
          }
        }
      }}
      @wa-after-hide=${(e: Event) => {
        if (e.target === e.currentTarget) {
          params.onDeactivateCell();
        }
      }}
    >
      <button
        type="button"
        slot="trigger"
        class="task-table-pane__inline-trigger task-table-pane__inline-trigger--active task-table-pane__label-trigger"
        title=${labelText}
      >
        ${renderLabelTriggerInner(labelText)}
      </button>
      ${params.labels.map((l) => renderLabelDropdownItem(l, row.task.labelId))}
    </wa-dropdown>
  `;
}

/** ラベル表示およびドロップダウン編集セルを描画する */
export function renderTaskLabelCell(
  row: TaskTableRowViewModel,
  params: Pick<
    TaskTableTemplatesParams,
    | "labels"
    | "activeEditCell"
    | "onActivateCell"
    | "onDeactivateCell"
    | "onRowLabelUpdate"
  >,
): HTMLTemplateResult {
  const taskId = row.task.id ?? 0;
  const labelText = row.labelName.trim() || "未分類";
  const content = isEditingCell(params.activeEditCell, taskId, "label")
    ? renderLabelDropdown(row, taskId, labelText, params)
    : renderLabelTrigger(taskId, labelText, params.onActivateCell);

  return html`
    <td class="task-table-pane__td task-table-pane__td--label">${content}</td>
  `;
}

function renderDueTrigger(
  row: TaskTableRowViewModel,
  taskId: number,
  dueDateObj: Date | null,
  iconName: string,
  onActivateCell: TaskTableTemplatesParams["onActivateCell"],
): HTMLTemplateResult {
  const displayDueDate = dueDateObj
    ? format(dueDateObj, "yyyy-MM-dd (EEE)")
    : "";
  const triggerStatusClass = row.taskDueInfo
    ? `task-table-pane__due-icon--${row.taskDueInfo.status}`
    : "task-table-pane__due-icon--default";

  return html`
    <button
      type="button"
      class="task-table-pane__inline-trigger task-table-pane__due-trigger"
      @click=${(e: Event) => {
        e.stopPropagation();
        onActivateCell(taskId, "dueDate");
      }}
    >
      <wa-icon
        library="my-icons"
        name=${iconName}
        class="task-table-pane__due-icon ${triggerStatusClass}"
      ></wa-icon>
      <span class="task-table-pane__due-text">${displayDueDate}</span>
    </button>
  `;
}

function renderDueDatePicker(
  taskId: number,
  iconName: string,
  dueDateObj: Date | null,
  row: TaskTableRowViewModel,
  params: Pick<
    TaskTableTemplatesParams,
    "onEditPopupAfterHide" | "onRowDueDateUpdate"
  >,
): HTMLTemplateResult {
  const formattedDueDate = dueDateObj ? format(dueDateObj, "yyyy-MM-dd") : "";
  const statusClass = row.taskDueInfo
    ? `task-table-pane__due-input--${row.taskDueInfo.status}`
    : "";

  return html`
    <datepicker-input
      class="task-table-pane__due-input task-table-pane__due-input--active ${statusClass}"
      size="s"
      icon=${iconName}
      .value=${formattedDueDate}
      @datepicker-change=${(e: CustomEvent<DatePickerChangeEventDetail>) => {
        params.onRowDueDateUpdate(taskId, e.detail?.date ?? null);
      }}
      @wa-after-hide=${params.onEditPopupAfterHide}
    ></datepicker-input>
  `;
}

/** 期限日表示および日付ピッカー編集セルを描画する */
export function renderTaskDueCell(
  row: TaskTableRowViewModel,
  params: Pick<
    TaskTableTemplatesParams,
    | "activeEditCell"
    | "onActivateCell"
    | "onEditPopupAfterHide"
    | "onRowDueDateUpdate"
  >,
): HTMLTemplateResult {
  const taskId = row.task.id ?? 0;
  const dueDateObj = row.task.dueDate ? new Date(row.task.dueDate) : null;
  const iconName = row.taskDueInfo?.icon ?? "calendar-solid-full";
  const content = isEditingCell(params.activeEditCell, taskId, "dueDate")
    ? renderDueDatePicker(taskId, iconName, dueDateObj, row, params)
    : renderDueTrigger(
        row,
        taskId,
        dueDateObj,
        iconName,
        params.onActivateCell,
      );

  return html`
    <td class="task-table-pane__td task-table-pane__td--due">${content}</td>
  `;
}

/** Issue 完了進捗セルを描画する */
export function renderIssueStatusCell(
  row: TaskTableRowViewModel,
): HTMLTemplateResult {
  return html`
    <td class="task-table-pane__td task-table-pane__td--issues">
      <span class="task-table-pane__issues-cell">
        ${
          row.issuesDueInfo
            ? html`<wa-icon
                library="my-icons"
                name=${row.issuesDueInfo.icon}
                class="task-table-pane__due-icon task-table-pane__due-icon--${row.issuesDueInfo.status}"
              ></wa-icon>`
            : null
        }
        <span>${row.issuesDone}/${row.issuesTotal}</span>
      </span>
    </td>
  `;
}

/** 行選択チェックボックスセルを描画する */
export function renderRowSelectCell(
  taskId: number,
  isSelected: boolean,
  onToggleRowSelect: (taskId: number) => void,
): HTMLTemplateResult {
  return html`
    <td class="task-table-pane__td task-table-pane__td--select">
      <wa-checkbox
        class="task-table-pane__checkbox-row"
        aria-label="タスク #${taskId} を選択"
        .checked=${live(isSelected)}
        @change=${() => onToggleRowSelect(taskId)}
      ></wa-checkbox>
    </td>
  `;
}
