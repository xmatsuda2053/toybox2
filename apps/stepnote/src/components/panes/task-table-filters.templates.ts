import { html, nothing, type HTMLTemplateResult } from "lit";
import {
  TASK_STATUS_ICON_MAP,
  TASK_STATUS_LIST,
  TASK_STATUS_MAP,
  TASK_STATUS_TYPE_MAP,
} from "@/constants/task-status.constants.js";
import type { TaskStatusCode } from "@/types/domain/task-status.type";
import type { TaskTableTemplatesParams } from "./task-table-pane.types.js";

const DUE_FILTER_OPTIONS = [
  {
    value: "all",
    icon: "calendar-solid-full",
    mod: "default",
    label: "期限: すべて",
  },
  {
    value: "overdue",
    icon: "fire-solid-full",
    mod: "overdue",
    label: "期限切れ",
  },
  {
    value: "asap",
    icon: "triangle-exclamation-solid-full",
    mod: "asap",
    label: "期限当日",
  },
  {
    value: "upcoming",
    icon: "calendar-solid-full",
    mod: "upcoming",
    label: "期限間近",
  },
] as const;

/**
 * ヘッダーバー（タイトル＋新規タスク作成ボタン）を描画する。
 */
export function renderTaskTableHeader(
  params: Pick<TaskTableTemplatesParams, "rows" | "hasLabels" | "onCreateTask">,
): HTMLTemplateResult {
  const createTooltip = params.hasLabels
    ? "新規タスクを作成 (Alt+N)"
    : "ラベルを登録してください";

  return html`
    <div class="task-table-pane__header">
      <div class="task-table-pane__header-left">
        <span class="task-table-pane__title">タスク一覧</span>
        <span class="task-table-pane__count">${params.rows.length}件</span>
      </div>
      <div class="task-table-pane__header-right">
        <wa-tooltip for="task-table-create-btn" trigger="hover">
          ${createTooltip}
        </wa-tooltip>
        <wa-button
          id="task-table-create-btn"
          class="task-table-pane__create-btn"
          variant="brand"
          appearance="outlined"
          size="s"
          ?disabled=${!params.hasLabels}
          @click=${params.onCreateTask}
        >
          <wa-icon
            slot="start"
            library="my-icons"
            name="plus-solid-full"
          ></wa-icon>
          新規タスク
        </wa-button>
      </div>
    </div>
  `;
}

function renderStatusFilterTriggerContent(
  statusCodes: readonly TaskStatusCode[],
): HTMLTemplateResult {
  if (statusCodes.length === 0) {
    return html`
      <span
        class="task-table-pane__filter-status-text task-table-pane__filter-status-text--empty"
      >
        状態: 未選択
      </span>
    `;
  }
  if (statusCodes.length === 1) {
    const code = statusCodes[0];
    return html`
      <wa-icon
        library="my-icons"
        name=${TASK_STATUS_ICON_MAP[code]}
        class="task-table-pane__status-icon type-${TASK_STATUS_TYPE_MAP[code]}"
      ></wa-icon>
      <span class="task-table-pane__filter-status-text">
        ${TASK_STATUS_MAP[code].labelJa}
      </span>
    `;
  }
  if (statusCodes.length === TASK_STATUS_LIST.length) {
    return html`
      <span class="task-table-pane__filter-status-text">状態: すべて</span>
    `;
  }
  const label = statusCodes
    .map((code) => TASK_STATUS_MAP[code].labelJa)
    .join("・");
  return html`
    <span class="task-table-pane__filter-status-text">${label}</span>
  `;
}

function renderStatusFilterOption(
  s: (typeof TASK_STATUS_LIST)[number],
  statusCodes: readonly TaskStatusCode[],
): HTMLTemplateResult {
  return html`
    <wa-dropdown-item
      value=${String(s.code)}
      type="checkbox"
      ?checked=${statusCodes.includes(s.code)}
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

function renderStatusFilterDropdown(
  params: TaskTableTemplatesParams,
): HTMLTemplateResult {
  const { statusCodes } = params.filter;
  const titleText =
    statusCodes.length > 0
      ? statusCodes.map((c) => TASK_STATUS_MAP[c].labelJa).join("・")
      : "状態: 未選択";

  return html`
    <wa-dropdown
      class="task-table-pane__filter-dropdown task-table-pane__filter-status"
      placement="bottom-start"
      @wa-select=${(e: CustomEvent<{ item?: { value?: string } }>) => {
        e.preventDefault();
        const val = e.detail?.item?.value;
        if (val !== undefined) {
          params.onStatusToggle(Number(val) as TaskStatusCode);
        }
      }}
    >
      <wa-button
        slot="trigger"
        class="task-table-pane__filter-trigger"
        variant="neutral"
        appearance="outlined"
        size="s"
        with-caret
        aria-label="状態フィルタ"
        title=${titleText}
      >
        ${renderStatusFilterTriggerContent(statusCodes)}
      </wa-button>
      ${TASK_STATUS_LIST.map((s) => renderStatusFilterOption(s, statusCodes))}
    </wa-dropdown>
  `;
}

function renderDueFilterSelect(
  params: TaskTableTemplatesParams,
): HTMLTemplateResult {
  return html`
    <wa-select
      class="task-table-pane__filter-select task-table-pane__filter-due"
      size="s"
      .value=${params.filter.dueFilter}
      aria-label="期限状況フィルタ"
      @change=${params.onDueSelectChange}
    >
      ${DUE_FILTER_OPTIONS.map(
        (opt) => html`
          <wa-option value=${opt.value}>
            <wa-icon
              slot="start"
              library="my-icons"
              name=${opt.icon}
              class="task-table-pane__due-icon task-table-pane__due-icon--${opt.mod}"
            ></wa-icon>
            ${opt.label}
          </wa-option>
        `,
      )}
    </wa-select>
  `;
}

function renderYearStatusDueFilters(
  params: TaskTableTemplatesParams,
): HTMLTemplateResult {
  return html`
    <wa-select
      class="task-table-pane__filter-select task-table-pane__filter-year"
      size="s"
      .value=${String(params.filter.fiscalYear)}
      aria-label="年度フィルタ"
      @change=${params.onFiscalYearSelectChange}
    >
      <wa-option value="all">全年度</wa-option>
      ${params.availableFiscalYears.map(
        (fy) => html`<wa-option value=${String(fy)}>${fy}年度</wa-option>`,
      )}
    </wa-select>

    ${renderStatusFilterDropdown(params)} ${renderDueFilterSelect(params)}
  `;
}

function renderLabelAndTagFilters(
  params: TaskTableTemplatesParams,
): HTMLTemplateResult {
  return html`
    <wa-select
      class="task-table-pane__filter-select task-table-pane__filter-label"
      size="s"
      .value=${String(params.filter.labelId)}
      aria-label="ラベルフィルタ"
      @change=${params.onLabelSelectChange}
    >
      <wa-option value="all">ラベル: すべて</wa-option>
      <wa-option value="uncategorized">未分類</wa-option>
      ${params.labels.map(
        (l) => html`<wa-option value=${String(l.id)}>${l.name}</wa-option>`,
      )}
    </wa-select>

    <wa-select
      class="task-table-pane__filter-select task-table-pane__filter-tag"
      size="s"
      .value=${String(params.filter.tagId)}
      aria-label="タグフィルタ"
      @change=${params.onTagSelectChange}
    >
      <wa-option value="all">タグ: すべて</wa-option>
      ${params.tags.map(
        (t) => html`<wa-option value=${String(t.id)}>${t.name}</wa-option>`,
      )}
    </wa-select>
  `;
}

/**
 * 複合フィルタバーを描画する。
 */
export function renderTaskTableFilters(
  params: TaskTableTemplatesParams,
): HTMLTemplateResult {
  return html`
    <div class="task-table-pane__filters">
      <search-input
        class="task-table-pane__filter-keyword"
        .value=${params.filter.keyword}
        placeholder="キーワード検索 (#タグ名 / -#タグ名 除外)..."
        @search-input=${params.onKeywordInput}
      ></search-input>
      ${renderYearStatusDueFilters(params)} ${renderLabelAndTagFilters(params)}
      <wa-button
        class="task-table-pane__filter-reset"
        variant="neutral"
        appearance="plain"
        size="s"
        @click=${params.onResetFilters}
      >
        <wa-icon
          slot="start"
          library="my-icons"
          name="xmark-solid-full"
        ></wa-icon>
        リセット
      </wa-button>
    </div>
  `;
}

/**
 * 選択件数フィードバックバーを描画する（将来の一括操作ボタン配置枠）。
 */
export function renderSelectionFeedbackBar(
  params: Pick<TaskTableTemplatesParams, "selectedCount" | "onClearSelection">,
): HTMLTemplateResult | typeof nothing {
  if (params.selectedCount <= 0) {
    return nothing;
  }

  return html`
    <div class="task-table-pane__selection-bar">
      <span class="task-table-pane__selection-count">
        ${params.selectedCount}件選択中
      </span>
      <div class="task-table-pane__selection-actions">
        <wa-button
          class="task-table-pane__selection-clear"
          variant="neutral"
          appearance="plain"
          size="s"
          @click=${params.onClearSelection}
        >
          選択を解除
        </wa-button>
      </div>
    </div>
  `;
}
