import { html, nothing, type HTMLTemplateResult } from "lit";
import type {
  MarkdownEditorCommand,
  MarkdownFeatureExtension,
} from "../types.js";
import type { MarkdownActionType } from "../editor/markdown-editor.js";
import {
  BASIC_MARKDOWN_HELP_ROWS,
  BASIC_TOOLBAR_BUTTONS,
  MODE_TABS,
  SECONDARY_TOOLBAR_BUTTONS,
  type MarkdownDisplayMode,
  type ToolbarButtonDef,
} from "./markdown-editor-preview.constants.js";

/**
 * ツールバーのアクションボタンを描画する
 */
export function renderToolbarButtonTemplate(
  btn: ToolbarButtonDef,
  onAction: (action: MarkdownActionType) => void,
  isSecondary = false,
): HTMLTemplateResult {
  const secondaryClass = isSecondary
    ? " markdown-editor-preview__toolbar-item--secondary"
    : "";
  return html`
    <button
      type="button"
      class="markdown-editor-preview__toolbar-btn${secondaryClass}"
      title="${btn.label}"
      aria-label="${btn.label}"
      @click=${() => onAction(btn.action)}
    >
      <wa-icon
        library="my-icons"
        name="${btn.icon}"
        label="${btn.label}"
      ></wa-icon>
    </button>
  `;
}

/**
 * ツールバーの主要書式アクションボタングループを描画する
 */
export function renderToolbarBasicActionsTemplate(
  onAction: (action: MarkdownActionType) => void,
): HTMLTemplateResult {
  return html`
    ${BASIC_TOOLBAR_BUTTONS.slice(0, 2).map((btn) =>
      renderToolbarButtonTemplate(btn, onAction),
    )}
    <span class="markdown-editor-preview__toolbar-separator"></span>
    ${BASIC_TOOLBAR_BUTTONS.slice(2).map((btn) =>
      renderToolbarButtonTemplate(btn, onAction),
    )}
  `;
}

/**
 * ツールバーの二次的書式アクションボタングループを描画する
 */
export function renderToolbarSecondaryActionsTemplate(
  onAction: (action: MarkdownActionType) => void,
): HTMLTemplateResult {
  return html`
    ${SECONDARY_TOOLBAR_BUTTONS.slice(0, 2).map((btn) =>
      renderToolbarButtonTemplate(btn, onAction, true),
    )}
    <span
      class="markdown-editor-preview__toolbar-separator markdown-editor-preview__toolbar-item--secondary"
    ></span>
    ${SECONDARY_TOOLBAR_BUTTONS.slice(2).map((btn) =>
      renderToolbarButtonTemplate(btn, onAction, true),
    )}
  `;
}

/**
 * 拡張メニュー内の追加書式セクションを描画する
 */
function renderMenuSecondaryActionsTemplate(): HTMLTemplateResult {
  return html`
    <div
      class="markdown-editor-preview__menu-section markdown-editor-preview__menu-section--secondary"
    >
      <h3 class="markdown-editor-preview__extension-menu-title">追加の書式</h3>
      ${SECONDARY_TOOLBAR_BUTTONS.map(
        (btn) => html`
          <wa-dropdown-item value="action:${btn.action}">
            <wa-icon
              slot="icon"
              library="my-icons"
              name="${btn.icon}"
              class="markdown-editor-preview__extension-menu-item-icon"
            ></wa-icon>
            ${btn.label}
          </wa-dropdown-item>
        `,
      )}
    </div>
  `;
}

function renderExtensionSubMenuTemplate(
  ext: MarkdownFeatureExtension,
  iconName: string,
): HTMLTemplateResult {
  return html`
    <wa-dropdown-item>
      <wa-icon
        slot="icon"
        library="my-icons"
        name="${iconName}"
        class="markdown-editor-preview__extension-menu-item-icon"
      ></wa-icon>
      ${ext.label}
      ${ext.subItems?.map(
        (sub) => html`
          <wa-dropdown-item slot="submenu" value="sub:${ext.id}:${sub.id}">
            <wa-icon
              slot="icon"
              library="my-icons"
              name="${sub.icon || iconName}"
              class="markdown-editor-preview__extension-menu-item-icon markdown-editor-preview__extension-menu-item-icon--${sub.id}"
            ></wa-icon>
            ${sub.label}
          </wa-dropdown-item>
        `,
      )}
    </wa-dropdown-item>
  `;
}

/**
 * 拡張機能の各メニュー項目（またはサブメニュー）を描画する
 */
function renderExtensionMenuItemTemplate(
  ext: MarkdownFeatureExtension,
): HTMLTemplateResult {
  const iconName = ext.toolbarItem?.icon || "tag-solid-full";
  if (ext.subItems && ext.subItems.length > 0) {
    return renderExtensionSubMenuTemplate(ext, iconName);
  }

  return html`
    <wa-dropdown-item value="ext:${ext.id}">
      <wa-icon
        slot="icon"
        library="my-icons"
        name="${iconName}"
        class="markdown-editor-preview__extension-menu-item-icon"
      ></wa-icon>
      ${ext.label}
    </wa-dropdown-item>
  `;
}

/**
 * 拡張機能ドロップダウンメニューコンテナを描画する
 */
export function renderExtensionMenuTemplate(
  extensions: readonly MarkdownFeatureExtension[],
  onSelect: (e: CustomEvent<{ item: { value: string } }>) => void,
): HTMLTemplateResult {
  const containerClass =
    extensions.length > 0
      ? ""
      : "markdown-editor-preview__extension-menu-container--responsive";

  return html`
    <div
      class="markdown-editor-preview__extension-menu-container ${containerClass}"
    >
      <wa-dropdown
        placement="bottom-start"
        class="markdown-editor-preview__extension-menu-dropdown"
        @wa-select=${onSelect}
      >
        <button
          slot="trigger"
          type="button"
          class="markdown-editor-preview__toolbar-btn markdown-editor-preview__toolbar-btn--extension-menu"
          title="拡張機能"
          aria-label="拡張機能"
        >
          <wa-icon
            library="my-icons"
            name="ellipsis-solid-full"
            label="拡張機能"
          ></wa-icon>
        </button>
        ${renderMenuSecondaryActionsTemplate()}
        ${
          extensions.length > 0
            ? html`
                <h3 class="markdown-editor-preview__extension-menu-title">
                  独自記法・拡張機能
                </h3>
                ${extensions.map((ext) => renderExtensionMenuItemTemplate(ext))}
              `
            : ""
        }
      </wa-dropdown>
    </div>
  `;
}

/**
 * Markdown 書式ツールバーを描画する
 */
export function renderToolbarTemplate(params: {
  extensions: readonly MarkdownFeatureExtension[];
  onAction: (action: MarkdownActionType) => void;
  onExtensionSelect: (e: CustomEvent<{ item: { value: string } }>) => void;
}): HTMLTemplateResult {
  const separatorClass =
    params.extensions.length > 0
      ? ""
      : "markdown-editor-preview__toolbar-menu-separator--responsive";

  return html`
    <div
      class="markdown-editor-preview__toolbar"
      role="toolbar"
      aria-label="Markdown 書式ツールバー"
    >
      ${renderToolbarBasicActionsTemplate(params.onAction)}
      <span
        class="markdown-editor-preview__toolbar-separator markdown-editor-preview__toolbar-item--secondary"
      ></span>
      ${renderToolbarSecondaryActionsTemplate(params.onAction)}
      <span
        class="markdown-editor-preview__toolbar-separator markdown-editor-preview__toolbar-menu-separator ${separatorClass}"
      ></span>
      ${renderExtensionMenuTemplate(
        params.extensions,
        params.onExtensionSelect,
      )}
    </div>
  `;
}

/**
 * 編集・スプリットモード時のワンタッチ整形ボタンを描画する
 */
export function renderFormatButtonTemplate(
  mode: MarkdownDisplayMode,
  onFormat: () => void,
): HTMLTemplateResult | typeof nothing {
  if (mode === "preview") return nothing;

  return html`
    <button
      type="button"
      class="markdown-editor-preview__toolbar-btn markdown-editor-preview__format-btn"
      title="整形"
      aria-label="整形"
      @click=${onFormat}
    >
      <wa-icon
        library="my-icons"
        name="wand-magic-sparkles-solid-full"
        label="整形"
      ></wa-icon>
    </button>
  `;
}

function renderSplitTabButtonTemplate(
  mode: MarkdownDisplayMode,
  allowSplit: boolean,
  onSetMode: (nextMode: MarkdownDisplayMode) => void,
): HTMLTemplateResult | string {
  if (!allowSplit) return "";
  const activeClass =
    mode === "split" ? "markdown-editor-preview__mode-btn--active" : "";

  return html`
    <button
      type="button"
      class="markdown-editor-preview__mode-btn ${activeClass}"
      role="tab"
      aria-selected=${mode === "split"}
      title="スプリット"
      aria-label="スプリット"
      @click=${() => onSetMode("split")}
    >
      <wa-icon
        library="my-icons"
        name="table-columns-solid-full"
        label="スプリット"
      ></wa-icon>
    </button>
  `;
}

/**
 * 表示モード切替タブグループを描画する
 */
export function renderModeSwitchTabsTemplate(
  mode: MarkdownDisplayMode,
  allowSplit: boolean,
  onSetMode: (nextMode: MarkdownDisplayMode) => void,
): HTMLTemplateResult {
  return html`
    <div
      class="markdown-editor-preview__mode-group"
      role="tablist"
      aria-label="表示モード切替"
    >
      ${renderSplitTabButtonTemplate(mode, allowSplit, onSetMode)}
      ${MODE_TABS.map(
        (tab) => html`
          <button
            type="button"
            class="markdown-editor-preview__mode-btn ${
              mode === tab.mode
                ? "markdown-editor-preview__mode-btn--active"
                : ""
            }"
            role="tab"
            aria-selected=${mode === tab.mode}
            title="${tab.label}"
            aria-label="${tab.label}"
            @click=${() => onSetMode(tab.mode)}
          >
            <wa-icon
              library="my-icons"
              name="${tab.icon}"
              label="${tab.label}"
            ></wa-icon>
          </button>
        `,
      )}
    </div>
  `;
}

function renderCommandSubmenuTemplate(
  commands: readonly MarkdownEditorCommand[],
): HTMLTemplateResult | typeof nothing {
  const activeCommands = commands.slice(0, 10);
  if (activeCommands.length === 0) return nothing;

  return html`
    <wa-dropdown-item>
      <wa-icon
        slot="icon"
        library="my-icons"
        name="terminal-solid-full"
        class="markdown-editor-preview__action-menu-item-icon"
      ></wa-icon>
      コマンド
      ${activeCommands.map(
        (cmd, index) => html`
          <wa-dropdown-item slot="submenu" value="command:${index}">
            <wa-icon
              slot="icon"
              library="my-icons"
              name="number-${index}-solid-full"
              class="markdown-editor-preview__action-menu-item-icon"
            ></wa-icon>
            ${cmd.label}
          </wa-dropdown-item>
        `,
      )}
    </wa-dropdown-item>
  `;
}

function renderActionMenuItemsTemplate(
  commands: readonly MarkdownEditorCommand[],
  showDeleteButton: boolean,
): HTMLTemplateResult {
  const hasExtendedActions = commands.length > 0 || showDeleteButton;

  return html`
    <wa-dropdown-item value="copy">
      <wa-icon
        slot="icon"
        library="my-icons"
        name="copy-solid-full"
        class="markdown-editor-preview__action-menu-item-icon"
      ></wa-icon>
      コピー
    </wa-dropdown-item>
    <wa-dropdown-item value="help">
      <wa-icon
        slot="icon"
        library="my-icons"
        name="question-solid-full"
        class="markdown-editor-preview__action-menu-item-icon"
      ></wa-icon>
      構文ヘルプ
    </wa-dropdown-item>
    ${hasExtendedActions ? html`<wa-divider></wa-divider>` : nothing}
    ${renderCommandSubmenuTemplate(commands)}
    ${
      showDeleteButton
        ? html`
            <wa-dropdown-item variant="danger" value="delete">
              <wa-icon
                slot="icon"
                library="my-icons"
                name="trash-solid-full"
                class="markdown-editor-preview__action-menu-item-icon"
              ></wa-icon>
              削除
            </wa-dropdown-item>
          `
        : nothing
    }
  `;
}

/**
 * エディタ操作メニュー（最右端ドロップダウン）を描画する
 */
export function renderActionMenuTemplate(params: {
  commands: readonly MarkdownEditorCommand[];
  showDeleteButton: boolean;
  onSelect: (e: CustomEvent<{ item: { value: string } }>) => void;
}): HTMLTemplateResult {
  return html`
    <div class="markdown-editor-preview__action-menu-container">
      <wa-dropdown
        placement="bottom-end"
        class="markdown-editor-preview__action-menu-dropdown"
        @wa-select=${params.onSelect}
      >
        <button
          slot="trigger"
          type="button"
          class="markdown-editor-preview__action-menu-btn"
          title="エディタメニュー"
          aria-label="エディタメニュー"
        >
          <wa-icon
            library="my-icons"
            name="bars-solid-full"
            label="エディタメニュー"
          ></wa-icon>
        </button>
        ${renderActionMenuItemsTemplate(
          params.commands,
          params.showDeleteButton,
        )}
      </wa-dropdown>
    </div>
  `;
}

function renderHelpExtensionRowTemplate(
  ext: MarkdownFeatureExtension,
  onInsert: (ext: MarkdownFeatureExtension) => void,
): HTMLTemplateResult {
  return html`
    <tr>
      <td class="markdown-editor-preview__help-col-label">${ext.label}</td>
      <td class="markdown-editor-preview__help-col-syntax">
        <code>${ext.template}</code>
      </td>
      <td class="markdown-editor-preview__help-col-desc">
        ${ext.description || "-"}
      </td>
      <td class="markdown-editor-preview__help-col-example">
        <code>${ext.example || ext.template}</code>
      </td>
      <td class="markdown-editor-preview__help-col-action">
        <button
          type="button"
          class="markdown-editor-preview__help-insert-btn"
          @click=${() => onInsert(ext)}
        >
          挿入
        </button>
      </td>
    </tr>
  `;
}

/**
 * 構文ヘルプダイアログ内の拡張機能・独自タグテーブルを描画する
 */
export function renderHelpExtensionTableTemplate(
  extensions: readonly MarkdownFeatureExtension[],
  onInsert: (ext: MarkdownFeatureExtension) => void,
): HTMLTemplateResult | string {
  if (extensions.length === 0) return "";

  return html`
    <section class="markdown-editor-preview__help-section">
      <h4 class="markdown-editor-preview__help-subtitle">拡張機能・独自タグ</h4>
      <table class="markdown-editor-preview__help-table">
        <thead>
          <tr>
            <th>機能名</th>
            <th>構文</th>
            <th>説明</th>
            <th>使用例</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${extensions.map((ext) =>
            renderHelpExtensionRowTemplate(ext, onInsert),
          )}
        </tbody>
      </table>
    </section>
  `;
}

/**
 * 構文ヘルプダイアログ内の基本 Markdown 記法テーブルを描画する
 */
export function renderHelpBasicTableTemplate(): HTMLTemplateResult {
  return html`
    <section class="markdown-editor-preview__help-section">
      <h4 class="markdown-editor-preview__help-subtitle">基本 Markdown 記法</h4>
      <table class="markdown-editor-preview__help-table">
        <thead>
          <tr>
            <th>記法</th>
            <th>入力例</th>
            <th>結果</th>
          </tr>
        </thead>
        <tbody>
          ${BASIC_MARKDOWN_HELP_ROWS.map(
            (row) => html`
              <tr>
                <td>${row.name}</td>
                <td><code>${row.syntax}</code></td>
                <td>${row.result}</td>
              </tr>
            `,
          )}
        </tbody>
      </table>
    </section>
  `;
}

function renderHelpHeaderTemplate(
  onClose: (e: Event) => void,
): HTMLTemplateResult {
  return html`
    <header class="markdown-editor-preview__help-header">
      <h3 class="markdown-editor-preview__help-title">Markdown 構文ヘルプ</h3>
      <button
        type="button"
        class="markdown-editor-preview__help-close-btn"
        title="閉じる"
        aria-label="閉じる"
        @click=${onClose}
      >
        <wa-icon
          library="my-icons"
          name="xmark-solid-full"
          label="閉じる"
        ></wa-icon>
      </button>
    </header>
  `;
}

/**
 * 構文ヘルプダイアログモーダルを描画する
 */
export function renderHelpModalTemplate(params: {
  isHelpOpen: boolean;
  extensions: readonly MarkdownFeatureExtension[];
  onClose: (e: Event) => void;
  onInsertExtension: (ext: MarkdownFeatureExtension) => void;
}): HTMLTemplateResult {
  const openClass = params.isHelpOpen
    ? "markdown-editor-preview__help-modal--open"
    : "";

  return html`
    <div
      class="markdown-editor-preview__help-modal ${openClass}"
      role="dialog"
      aria-modal="true"
      aria-label="構文ヘルプ"
    >
      <div
        class="markdown-editor-preview__help-backdrop"
        @click=${params.onClose}
      ></div>
      <div
        class="markdown-editor-preview__help-dialog"
        @click=${(e: Event) => e.stopPropagation()}
      >
        ${renderHelpHeaderTemplate(params.onClose)}
        <div class="markdown-editor-preview__help-content">
          ${renderHelpExtensionTableTemplate(
            params.extensions,
            params.onInsertExtension,
          )}
          ${renderHelpBasicTableTemplate()}
        </div>
      </div>
    </div>
  `;
}
