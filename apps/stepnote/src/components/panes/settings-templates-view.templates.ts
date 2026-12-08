import { html, type HTMLTemplateResult } from "lit";
import "@shared/components/markdown";
import type { MarkdownDisplayMode } from "@shared/components/markdown";
import type {
  TaskTemplateIssue,
  TaskTemplateRecord,
} from "@/db/models/template.model.js";
import { extractIssueTitle } from "@/utils/task-filter.utils.js";
import {
  renderSettingsDetailPane,
  renderSettingsMasterItem,
  renderSettingsMasterPane,
} from "./settings-master-detail.templates.js";

const BLOCK_CLASS = "settings-templates-view";

/**
 * テンプレート一覧アイテム1件のオプション
 */
export interface TemplateMasterItemOptions {
  template: TaskTemplateRecord;
  isSelected: boolean;
  onSelect: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
  onMenuSelect: (action: string, id: number) => void;
}

/**
 * テンプレート行メニューのドロップダウンを描画する
 */
function renderTemplateMenuDropdown(
  template: TaskTemplateRecord,
  onMenuSelect: (action: string, id: number) => void,
): HTMLTemplateResult {
  return html`
    <wa-dropdown
      class="${BLOCK_CLASS}__item-dropdown"
      placement="bottom-end"
      @click=${(e: MouseEvent) => e.stopPropagation()}
      @wa-select=${(e: CustomEvent<{ item: { value: string } }>) => {
        e.stopPropagation();
        if (template.id !== undefined) {
          onMenuSelect(e.detail.item.value, template.id);
        }
      }}
    >
      <wa-button
        slot="trigger"
        class="${BLOCK_CLASS}__btn-menu"
        variant="neutral"
        appearance="plain"
        size="s"
        title="メニュー"
        aria-label="Template options"
      >
        <wa-icon library="my-icons" name="bars-solid-full"></wa-icon>
      </wa-button>
      <wa-dropdown-item value="clone">
        <wa-icon
          slot="icon"
          library="my-icons"
          name="copy-solid-full"
        ></wa-icon>
        複製
      </wa-dropdown-item>
      <wa-dropdown-item value="delete" variant="danger">
        <wa-icon
          slot="icon"
          library="my-icons"
          name="trash-solid-full"
        ></wa-icon>
        削除
      </wa-dropdown-item>
    </wa-dropdown>
  `;
}

/**
 * テンプレート一覧アイテムを描画する
 */
export function renderTemplateMasterItem(
  options: TemplateMasterItemOptions,
): HTMLTemplateResult {
  const { template, isSelected, onSelect, onKeyDown, onMenuSelect } = options;

  return renderSettingsMasterItem({
    blockClass: BLOCK_CLASS,
    isSelected,
    mainContent: html`<span class="${BLOCK_CLASS}__item-title"
      >${template.name}</span
    >`,
    trailingAction: renderTemplateMenuDropdown(template, onMenuSelect),
    onSelect,
    onKeyDown,
  });
}

/**
 * テンプレート一覧左ペインを描画する
 */
export function renderTemplateMasterPane(
  templates: readonly TaskTemplateRecord[],
  editingTemplateId: number | undefined,
  isCreatingNew: boolean,
  handlers: {
    onCreateNew: () => void;
    onSelect: (template: TaskTemplateRecord) => void;
    onKeyDown: (e: KeyboardEvent, template: TaskTemplateRecord) => void;
    onMenuSelect: (action: string, id: number) => void;
  },
): HTMLTemplateResult {
  return renderSettingsMasterPane({
    blockClass: BLOCK_CLASS,
    title: "テンプレート一覧",
    createBtnId: "settings-template-create-btn",
    createLabel: "新規テンプレートを作成",
    onCreateNew: handlers.onCreateNew,
    listContent: templates.map((template) =>
      renderTemplateMasterItem({
        template,
        isSelected: editingTemplateId === template.id && !isCreatingNew,
        onSelect: () => handlers.onSelect(template),
        onKeyDown: (e) => handlers.onKeyDown(e, template),
        onMenuSelect: handlers.onMenuSelect,
      }),
    ),
  });
}

/**
 * テンプレート保存ボタンを描画する
 */
export function renderTemplateSaveButton(
  isSaveDisabled: boolean,
  isDirty: boolean,
  onSave: () => void | Promise<void>,
): HTMLTemplateResult {
  const saveButtonVariant = isDirty ? "brand" : "neutral";
  const saveButtonAppearance = isDirty ? "accent" : "plain";
  const saveButtonClass = `${BLOCK_CLASS}__btn-save${
    isDirty ? ` ${BLOCK_CLASS}__btn-save--dirty` : ""
  }`;
  const tooltipText = isDirty
    ? "未保存の変更があります（クリックして保存）"
    : "テンプレートを保存";

  return html`
    <wa-tooltip
      for="settings-template-save-btn"
      placement="bottom"
      trigger="hover"
    >
      ${tooltipText}
    </wa-tooltip>
    <wa-button
      id="settings-template-save-btn"
      class="${saveButtonClass}"
      variant="${saveButtonVariant}"
      appearance="${saveButtonAppearance}"
      size="m"
      title="${tooltipText}"
      aria-label="${tooltipText}"
      ?disabled=${isSaveDisabled}
      @click=${onSave}
    >
      ${
        isDirty
          ? html`<wa-icon
              library="my-icons"
              name="floppy-disk-regular-full"
              label="${tooltipText}"
              animation="shake"
            ></wa-icon>`
          : html`<wa-icon
              library="my-icons"
              name="floppy-disk-regular-full"
              label="${tooltipText}"
            ></wa-icon>`
      }
    </wa-button>
  `;
}

/**
 * Issue行ドロップダウンメニュー項目群を描画する
 */
export function renderTemplateIssueMenuItems(
  isFirst: boolean,
  isLast: boolean,
): HTMLTemplateResult {
  return html`
    <wa-dropdown-item value="move-up" ?disabled=${isFirst}>
      <wa-icon
        slot="icon"
        library="my-icons"
        name="angle-up-solid-full"
      ></wa-icon>
      上へ移動
    </wa-dropdown-item>
    <wa-dropdown-item value="move-down" ?disabled=${isLast}>
      <wa-icon
        slot="icon"
        library="my-icons"
        name="angle-down-solid-full"
      ></wa-icon>
      下へ移動
    </wa-dropdown-item>
    <wa-dropdown-item value="delete">
      <wa-icon slot="icon" library="my-icons" name="trash-solid-full"></wa-icon>
      削除
    </wa-dropdown-item>
  `;
}

/**
 * Issue一覧マスター領域の外枠を描画する
 */
export function renderTemplateIssueMasterPane(
  onAddIssue: () => void,
  issueListContent: unknown,
): HTMLTemplateResult {
  return html`
    <div class="${BLOCK_CLASS}__issue-master">
      <div class="${BLOCK_CLASS}__issue-master-header">
        <span class="${BLOCK_CLASS}__section-label">登録Issue一覧</span>
        <wa-tooltip
          for="settings-issue-add-btn"
          placement="bottom"
          trigger="hover"
        >
          Issueを追加
        </wa-tooltip>
        <wa-button
          id="settings-issue-add-btn"
          class="${BLOCK_CLASS}__btn-add-issue"
          variant="neutral"
          appearance="plain"
          size="s"
          title="Issueを追加"
          aria-label="Issueを追加"
          @click=${onAddIssue}
        >
          <wa-icon library="my-icons" name="plus-solid-full"></wa-icon>
        </wa-button>
      </div>
      <div class="${BLOCK_CLASS}__issue-list">${issueListContent}</div>
    </div>
  `;
}

/**
 * Issue一覧アイテム1件を描画する
 */
export function renderTemplateIssueMasterItem(
  issue: TaskTemplateIssue,
  isSelected: boolean,
  onSelect: () => void,
  onKeyDown: (e: KeyboardEvent) => void,
  dropdown: HTMLTemplateResult,
): HTMLTemplateResult {
  const itemClass = isSelected
    ? `${BLOCK_CLASS}__issue-item ${BLOCK_CLASS}__issue-item--selected`
    : `${BLOCK_CLASS}__issue-item`;
  const displayTitle = extractIssueTitle(issue.value);

  return html`
    <div
      class="${itemClass}"
      role="button"
      tabindex="0"
      @click=${onSelect}
      @keydown=${onKeyDown}
    >
      <div class="${BLOCK_CLASS}__item-main">
        <span class="${BLOCK_CLASS}__item-title">${displayTitle}</span>
      </div>
      ${dropdown}
    </div>
  `;
}

/**
 * Issue期日オフセット設定行を描画する
 */
export function renderTemplateIssueOffsetRow(
  currentIssue: TaskTemplateIssue,
  onToggleEnabled: (enabled: boolean) => void,
  onOffsetChange: (dayOffset: number) => void,
): HTMLTemplateResult {
  const hasDueDate = typeof currentIssue.dayOffset === "number";

  return html`
    <div class="${BLOCK_CLASS}__issue-offset-row">
      <wa-switch
        class="${BLOCK_CLASS}__issue-offset-switch"
        size="s"
        ?checked=${hasDueDate}
        @change=${(e: Event) => {
          onToggleEnabled((e.target as HTMLInputElement).checked);
        }}
      >
        期日を設定
      </wa-switch>
      <wa-input
        type="number"
        size="s"
        class="${BLOCK_CLASS}__issue-offset-input"
        ?disabled=${!hasDueDate}
        .value=${hasDueDate ? String(currentIssue.dayOffset) : ""}
        @input=${(e: Event) => {
          const val = (e.target as HTMLInputElement).value;
          const num = val === "" ? 0 : Number(val);
          onOffsetChange(Number.isNaN(num) ? 0 : num);
        }}
      ></wa-input>
      <span class="${BLOCK_CLASS}__issue-offset-unit">日後</span>
    </div>
  `;
}

/**
 * Issueディテール領域（右側エディタ・日数設定）を描画する
 */
export function renderTemplateIssueDetail(
  currentIssue: TaskTemplateIssue | undefined,
  issueDescMode: MarkdownDisplayMode,
  themeMode: "light" | "dark",
  handlers: {
    onModeChange: (mode: MarkdownDisplayMode) => void;
    onValueChange: (value: string) => void;
    onToggleOffsetEnabled: (enabled: boolean) => void;
    onOffsetChange: (dayOffset: number) => void;
  },
): HTMLTemplateResult {
  if (!currentIssue) {
    return html`
      <div class="${BLOCK_CLASS}__issue-detail">
        <div class="${BLOCK_CLASS}__placeholder">
          Issueが登録されていません。「＋」ボタンから追加してください。
        </div>
      </div>
    `;
  }

  return html`
    <div class="${BLOCK_CLASS}__issue-detail">
      <markdown-editor-preview
        class="${BLOCK_CLASS}__issue-editor"
        .titleText=${`#${currentIssue.order} Issue本文`}
        .value=${currentIssue.value}
        .mode=${issueDescMode}
        .themeMode=${themeMode}
        .darkTheme=${"soft"}
        @mode-change=${(e: CustomEvent<{ mode: MarkdownDisplayMode }>) => {
          handlers.onModeChange(e.detail?.mode ?? "edit");
        }}
        @markdown-change=${(e: CustomEvent<{ value: string }>) => {
          handlers.onValueChange(e.detail?.value ?? "");
        }}
      ></markdown-editor-preview>

      ${renderTemplateIssueOffsetRow(
        currentIssue,
        handlers.onToggleOffsetEnabled,
        handlers.onOffsetChange,
      )}
    </div>
  `;
}

/**
 * テンプレート詳細編集フォームを描画する
 */
export interface TemplateDetailFormOptions {
  formName: string;
  formDescription: string;
  descMode: MarkdownDisplayMode;
  themeMode: "light" | "dark";
  isSaveDisabled: boolean;
  isDirty: boolean;
  issueSection: HTMLTemplateResult;
  onNameInput: (name: string) => void;
  onDescModeChange: (mode: MarkdownDisplayMode) => void;
  onDescriptionChange: (value: string) => void;
  onSave: () => void | Promise<void>;
}

/**
 * テンプレート詳細編集フォーム全体を描画する
 */
export function renderTemplateDetailForm(
  options: TemplateDetailFormOptions,
): HTMLTemplateResult {
  return html`
    <div class="${BLOCK_CLASS}__form">
      <div class="${BLOCK_CLASS}__name-row">
        <wa-input
          class="${BLOCK_CLASS}__form-name"
          label="テンプレート名"
          placeholder="テンプレートの名称を入力"
          .value=${options.formName}
          required
          @input=${(e: Event) => {
            options.onNameInput((e.target as HTMLInputElement).value);
          }}
        ></wa-input>
        ${renderTemplateSaveButton(
          options.isSaveDisabled,
          options.isDirty,
          options.onSave,
        )}
      </div>

      <div class="${BLOCK_CLASS}__form-body">
        <div class="${BLOCK_CLASS}__desc-container">
          <markdown-editor-preview
            class="${BLOCK_CLASS}__desc-editor"
            .titleText=${"タスク概要"}
            .value=${options.formDescription}
            .mode=${options.descMode}
            .themeMode=${options.themeMode}
            .darkTheme=${"soft"}
            @mode-change=${(e: CustomEvent<{ mode: MarkdownDisplayMode }>) => {
              options.onDescModeChange(e.detail?.mode ?? "edit");
            }}
            @markdown-change=${(e: CustomEvent<{ value: string }>) => {
              options.onDescriptionChange(e.detail?.value ?? "");
            }}
          ></markdown-editor-preview>
        </div>

        ${options.issueSection}
      </div>
    </div>
  `;
}

/**
 * テンプレート管理ディテールペインを描画する
 */
export function renderTemplateDetailPane(
  hasSelection: boolean,
  renderForm: () => HTMLTemplateResult,
): HTMLTemplateResult {
  return renderSettingsDetailPane({
    blockClass: BLOCK_CLASS,
    emptyClassSuffix: "placeholder",
    hasSelection,
    emptyMessage:
      "左の一覧からテンプレートを選択するか、「新規作成」をクリックしてください。",
    renderContent: renderForm,
  });
}
