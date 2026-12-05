import { html, nothing, type HTMLTemplateResult } from "lit";
import "@shared/components";
import type { TagVariant } from "@/db/models/tag.model.js";
import { resolveWaTagVariant } from "@/utils/tag.utils.js";

/**
 * Step-Note 標準タグバッジを描画する
 */
export function renderStepnoteTag(
  name: string,
  variant: TagVariant,
  size: "xs" | "s" = "s",
): HTMLTemplateResult {
  return html`
    <wa-tag
      size="${size}"
      pill
      appearance="filled"
      class="stepnote-tag stepnote-tag--${variant}"
      variant=${resolveWaTagVariant(variant)}
      >${name}</wa-tag
    >
  `;
}

/**
 * 設定画面一覧アイテム共通オプション
 */
export interface SettingsMasterItemOptions {
  blockClass: string;
  isSelected: boolean;
  mainContent: HTMLTemplateResult;
  trailingAction: HTMLTemplateResult;
  onSelect: () => void;
  onKeyDown?: (e: KeyboardEvent) => void;
}

/**
 * 設定画面一覧削除ボタンを描画する
 */
export function renderSettingsMasterDeleteButton(
  label: string,
  onDelete: () => void,
): HTMLTemplateResult {
  return html`
    <wa-button
      variant="danger"
      appearance="plain"
      size="s"
      title=${label}
      aria-label=${label}
      @click=${(e: MouseEvent) => {
        e.stopPropagation();
        onDelete();
      }}
    >
      <wa-icon library="my-icons" name="trash-solid-full"></wa-icon>
    </wa-button>
  `;
}

/**
 * 設定画面左ペインの一覧アイテム1行を描画する
 */
export function renderSettingsMasterItem(
  options: SettingsMasterItemOptions,
): HTMLTemplateResult {
  const {
    blockClass,
    isSelected,
    mainContent,
    trailingAction,
    onSelect,
    onKeyDown,
  } = options;
  const itemClass = isSelected
    ? `${blockClass}__master-item ${blockClass}__master-item--selected`
    : `${blockClass}__master-item`;

  const handleKeyDown =
    onKeyDown ??
    ((e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelect();
      }
    });

  return html`
    <div
      class="${itemClass}"
      role="button"
      tabindex="0"
      @click=${onSelect}
      @keydown=${handleKeyDown}
    >
      <div class="${blockClass}__item-main">${mainContent}</div>
      ${trailingAction}
    </div>
  `;
}

/**
 * 設定画面左ペイン全体共通オプション
 */
export interface SettingsMasterPaneOptions {
  blockClass: string;
  title: string;
  createBtnId: string;
  createLabel: string;
  onCreateNew: () => void;
  listContent: HTMLTemplateResult | HTMLTemplateResult[];
}

/**
 * 設定画面左ペイン（タイトル・新規作成ボタン・一覧コンテナ）を描画する
 */
export function renderSettingsMasterPane(
  options: SettingsMasterPaneOptions,
): HTMLTemplateResult {
  const {
    blockClass,
    title,
    createBtnId,
    createLabel,
    onCreateNew,
    listContent,
  } = options;

  return html`
    <div class="${blockClass}__master">
      <div class="${blockClass}__master-header">
        <span class="${blockClass}__master-title">${title}</span>
        <wa-tooltip for="${createBtnId}" placement="bottom" trigger="hover">
          ${createLabel}
        </wa-tooltip>
        <wa-button
          id="${createBtnId}"
          class="${blockClass}__btn-new"
          variant="neutral"
          appearance="plain"
          size="s"
          aria-label="${createLabel}"
          @click=${onCreateNew}
        >
          <wa-icon library="my-icons" name="plus-solid-full"></wa-icon>
        </wa-button>
      </div>
      <div class="${blockClass}__master-list">${listContent}</div>
    </div>
  `;
}

/**
 * 設定画面右ペイン共通オプション
 */
export interface SettingsDetailPaneOptions {
  blockClass: string;
  emptyClassSuffix?: "empty" | "placeholder";
  hasSelection: boolean;
  emptyMessage: string;
  renderContent: () => HTMLTemplateResult;
}

/**
 * 設定画面右ペイン（フォームまたは未選択メッセージ）を描画する
 */
export function renderSettingsDetailPane(
  options: SettingsDetailPaneOptions,
): HTMLTemplateResult {
  const {
    blockClass,
    emptyClassSuffix = "empty",
    hasSelection,
    emptyMessage,
    renderContent,
  } = options;

  return html`
    <div class="${blockClass}__detail">
      ${
        hasSelection
          ? renderContent()
          : html`<div class="${blockClass}__${emptyClassSuffix}">
              ${emptyMessage}
            </div>`
      }
    </div>
  `;
}

/**
 * 設定画面詳細フォーム共通シェルオプション
 */
export interface SettingsDetailFormOptions {
  blockClass: string;
  title: string;
  fields: HTMLTemplateResult;
  errorMessage: string;
  isSaveDisabled: boolean;
  onSubmit: () => void | Promise<void>;
}

/**
 * 設定画面詳細フォーム共通シェルを描画する
 */
export function renderSettingsDetailForm(
  options: SettingsDetailFormOptions,
): HTMLTemplateResult {
  const { blockClass, title, fields, errorMessage, isSaveDisabled, onSubmit } =
    options;

  return html`
    <form
      class="${blockClass}__form"
      @submit=${(e: Event) => {
        e.preventDefault();
        void onSubmit();
      }}
    >
      <div class="${blockClass}__form-header">
        <span class="${blockClass}__form-title">${title}</span>
      </div>
      ${fields}
      ${
        errorMessage
          ? html`<div class="${blockClass}__error">${errorMessage}</div>`
          : nothing
      }
      <div class="${blockClass}__form-actions">
        <wa-button
          variant="brand"
          size="s"
          type="submit"
          ?disabled=${isSaveDisabled}
        >
          保存
        </wa-button>
      </div>
    </form>
  `;
}

/**
 * 設定画面削除確認ダイアログ共通オプション
 */
export interface SettingsDeleteDialogOptions {
  blockClass: string;
  label: string;
  isOpen: boolean;
  bodyContent: HTMLTemplateResult;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}

/**
 * 設定画面削除確認ダイアログを描画する
 */
export function renderSettingsDeleteDialog(
  options: SettingsDeleteDialogOptions,
): HTMLTemplateResult {
  const { blockClass, label, isOpen, bodyContent, onClose, onConfirm } =
    options;

  return html`
    <wa-dialog label="${label}" ?open=${isOpen} @wa-after-hide=${onClose}>
      <div class="${blockClass}__dialog-body">${bodyContent}</div>
      <div slot="footer" class="${blockClass}__dialog-footer">
        <wa-button
          variant="neutral"
          appearance="plain"
          size="s"
          @click=${onClose}
        >
          キャンセル
        </wa-button>
        <wa-button variant="danger" size="s" @click=${onConfirm}
          >削除</wa-button
        >
      </div>
    </wa-dialog>
  `;
}
