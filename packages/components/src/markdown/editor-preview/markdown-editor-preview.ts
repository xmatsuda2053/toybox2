import { LitElement, html, nothing, unsafeCSS, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import editorPreviewStyles from "./markdown-editor-preview.scss?inline";
import type { Extension } from "@codemirror/state";
import type {
  MarkdownProcessorOptions,
  MarkdownFeatureExtension,
  MarkdownDarkThemeVariant,
  MarkdownLightThemeVariant,
  MarkdownEditorCommand,
} from "../types.js";
import { debounce } from "@shared/utils";
import {
  observeThemeChanges,
  resolveThemeMode,
  applyHostThemeSync,
} from "../utils/theme-sync.js";
import {
  MarkdownEditor,
  type MarkdownActionType,
} from "../editor/markdown-editor.js";
import type { MarkdownPreview } from "../preview/markdown-preview.js";
import "../preview/markdown-preview.js";
import type { EditorScrollPosition } from "../utils/scroll-sync.utils.js";
import { formatMarkdown } from "../formatter/markdown-formatter.js";
import "@awesome.me/webawesome/dist/components/dropdown/dropdown.js";
import "@awesome.me/webawesome/dist/components/dropdown-item/dropdown-item.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import {
  DEFAULT_MARKDOWN_EXTENSIONS,
  type MarkdownDisplayMode,
} from "./markdown-editor-preview.constants.js";
import {
  renderActionMenuTemplate,
  renderExtensionMenuTemplate,
  renderFormatButtonTemplate,
  renderHelpBasicTableTemplate,
  renderHelpExtensionTableTemplate,
  renderHelpModalTemplate,
  renderModeSwitchTabsTemplate,
  renderToolbarBasicActionsTemplate,
  renderToolbarSecondaryActionsTemplate,
  renderToolbarTemplate,
} from "./markdown-editor-preview.templates.js";

export { DEFAULT_MARKDOWN_EXTENSIONS, type MarkdownDisplayMode };

/**
 * 拡張機能設定をマージした MarkdownProcessorOptions を生成する純粋関数
 */
function computeEffectiveProcessorOptions(
  baseOptions: MarkdownProcessorOptions | undefined,
  extensions: readonly MarkdownFeatureExtension[],
): MarkdownProcessorOptions {
  const options = baseOptions || {};
  const extRemarkPlugins = extensions.flatMap(
    (e) => e.processor?.remarkPlugins || [],
  );
  const extRehypePlugins = extensions.flatMap(
    (e) => e.processor?.rehypePlugins || [],
  );
  const extSanitizers = extensions
    .map((e) => e.processor?.sanitizeSchemaModifier)
    .filter((fn): fn is NonNullable<typeof fn> => typeof fn === "function");

  let sanitizeSchemaModifier = options.sanitizeSchemaModifier;
  if (extSanitizers.length > 0) {
    sanitizeSchemaModifier = (schema) => {
      let current = options.sanitizeSchemaModifier
        ? options.sanitizeSchemaModifier(schema)
        : schema;
      for (const modifier of extSanitizers) {
        current = modifier(current);
      }
      return current;
    };
  }

  return {
    remarkPlugins: [...(options.remarkPlugins || []), ...extRemarkPlugins],
    rehypePlugins: [...(options.rehypePlugins || []), ...extRehypePlugins],
    sanitizeSchemaModifier,
  };
}

/**
 * 拡張機能設定をマージした CodeMirror 拡張機能リストを生成する純粋関数
 */
function computeEffectiveEditorExtensions(
  customExtensions: readonly Extension[],
  extensions: readonly MarkdownFeatureExtension[],
): Extension[] {
  const extEditorExtensions = extensions.flatMap(
    (e) => e.editorExtensions || [],
  );
  return [...customExtensions, ...extEditorExtensions];
}

/**
 * 統合 Markdown エディタ＆プレビューコンポーネント (<markdown-editor-preview>)
 *
 * エディタ (<markdown-editor>) とプレビュー (<markdown-preview>) を内包し、
 * スプリット表示 (左右 1:1) やタブ切り替え表示、および debounce プレビュー更新を提供する。
 */
@customElement("markdown-editor-preview")
export class MarkdownEditorPreview extends LitElement {
  public static override styles = unsafeCSS(editorPreviewStyles);

  /** 内部エディタ要素への参照を取得する */
  public get editorElement(): MarkdownEditor | null {
    return (
      (this.renderRoot?.querySelector?.("markdown-editor") as MarkdownEditor) ??
      null
    );
  }

  /** 内部プレビュー要素への参照を取得する */
  public get previewElement(): MarkdownPreview | null {
    return (
      (this.renderRoot?.querySelector?.(
        "markdown-preview",
      ) as MarkdownPreview) ?? null
    );
  }

  /**
   * 内部エディタの表示・サイズ計測をリフレッシュする。
   */
  public refreshEditor(): void {
    const editor = this.editorElement;
    if (editor && typeof editor.refresh === "function") {
      editor.refresh();
    }
  }

  /** ドキュメントテキスト */
  @property({ type: String })
  public value = "";

  /** スプリット表示の利用可否 */
  @property({
    type: Boolean,
    attribute: "allow-split",
    converter: {
      fromAttribute: (val: string | null) => val !== "false" && val !== null,
    },
  })
  public allowSplit = true;

  private _mode?: MarkdownDisplayMode;

  /** 表示モード ("split" | "edit" | "preview") */
  @property({ type: String })
  public get mode(): MarkdownDisplayMode {
    if (this._mode) {
      if (!this.allowSplit && this._mode === "split") {
        return this.hasContent ? "preview" : "edit";
      }
      return this._mode;
    }
    return this.hasContent ? "preview" : "edit";
  }

  public set mode(val: MarkdownDisplayMode) {
    const oldMode = this._mode;
    if (val === "split" && !this.allowSplit) {
      this._mode = this.hasContent ? "preview" : "edit";
    } else {
      this._mode = val;
    }
    this.requestUpdate("mode", oldMode);
  }

  /** 入力内容が存在するかどうか */
  private get hasContent(): boolean {
    return Boolean(this.value && this.value.trim().length > 0);
  }

  /** タイトル表示文字列 */
  @property({ type: String, attribute: "title-text" })
  public titleText = "";

  /** プラグイン・サニタイズ設定オプション (DI) */
  @property({ type: Object })
  public processorOptions?: MarkdownProcessorOptions;

  /** テーマモード ("light" | "dark" | "auto") */
  @property({ type: String, attribute: "theme-mode" })
  public themeMode: "light" | "dark" | "auto" = "auto";

  /** ダークモードスタイル種別 ("contrast" | "soft") */
  @property({ type: String, attribute: "dark-theme" })
  public darkTheme: MarkdownDarkThemeVariant = "contrast";

  /** ライトモードスタイル種別 ("default") */
  @property({ type: String, attribute: "light-theme" })
  public lightTheme: MarkdownLightThemeVariant = "default";

  /** 固定サイズ表示時の高さ（例: "400px", "50vh", 500） */
  @property()
  public height?: string | number;

  /**
   * 有効な固定高さを取得する。
   * 数値や単位なし文字列の場合は "px" を自動補完する。
   */
  public get effectiveHeight(): string | undefined {
    if (
      this.height === undefined ||
      this.height === null ||
      this.height === ""
    ) {
      return undefined;
    }
    if (typeof this.height === "number") {
      return `${this.height}px`;
    }
    const trimmed = String(this.height).trim();
    if (!trimmed) return undefined;
    if (/^\d+(\.\d+)?$/.test(trimmed)) {
      return `${trimmed}px`;
    }
    return trimmed;
  }

  /** 削除ボタンの表示有無 */
  @property({ type: Boolean, attribute: "show-delete-button" })
  public showDeleteButton = false;

  /** カスタムコマンド定義リスト（最大10件、コマンド0〜コマンド9） */
  @property({ type: Array })
  public commands: readonly MarkdownEditorCommand[] = [];

  /** 拡張機能パッケージ (DI) */
  @property({ attribute: false })
  public extensions: MarkdownFeatureExtension[] = [
    ...DEFAULT_MARKDOWN_EXTENSIONS,
  ];

  /** CodeMirror 拡張機能 (DI) */
  @property({ attribute: false })
  public customExtensions: Extension[] = [];

  /** プレビューへ渡す遅延同期テキスト */
  @state()
  public previewValue = "";

  /** 現在適用されている解決済みテーマ ("light" | "dark") */
  @state()
  public currentTheme: "light" | "dark" = "light";

  /** 構文ヘルプモーダルの開閉状態 */
  @state()
  public isHelpOpen = false;

  /** 拡張機能ドロップダウンメニューの開閉状態 */
  @state()
  public isExtensionMenuOpen = false;

  /** エディタ操作メニュー（右端ドロップダウン）の開閉状態 */
  @state()
  public isActionMenuOpen = false;

  private cachedProcessorOptions?: MarkdownProcessorOptions;
  private lastProcessorOptionsSource?: MarkdownProcessorOptions;
  private lastExtensionsForProcessor?: readonly MarkdownFeatureExtension[];
  private cachedEditorExtensions?: Extension[];
  private lastCustomExtensions?: readonly Extension[];
  private lastExtensionsForEditor?: readonly MarkdownFeatureExtension[];

  /**
   * 拡張機能の設定をマージした有効な MarkdownProcessorOptions を取得する。
   */
  public get effectiveProcessorOptions(): MarkdownProcessorOptions {
    if (
      this.cachedProcessorOptions &&
      this.lastProcessorOptionsSource === this.processorOptions &&
      this.lastExtensionsForProcessor === this.extensions
    ) {
      return this.cachedProcessorOptions;
    }
    this.lastProcessorOptionsSource = this.processorOptions;
    this.lastExtensionsForProcessor = this.extensions;
    this.cachedProcessorOptions = computeEffectiveProcessorOptions(
      this.processorOptions,
      this.extensions,
    );
    return this.cachedProcessorOptions;
  }

  /**
   * 拡張機能の設定をマージした有効な CodeMirror 拡張機能リストを取得する。
   */
  public get effectiveEditorExtensions(): Extension[] {
    if (
      this.cachedEditorExtensions &&
      this.lastCustomExtensions === this.customExtensions &&
      this.lastExtensionsForEditor === this.extensions
    ) {
      return this.cachedEditorExtensions;
    }
    this.lastCustomExtensions = this.customExtensions;
    this.lastExtensionsForEditor = this.extensions;
    this.cachedEditorExtensions = computeEffectiveEditorExtensions(
      this.customExtensions,
      this.extensions,
    );
    return this.cachedEditorExtensions;
  }

  private disconnectThemeObserver?: () => void;
  private pendingSyncPosition: EditorScrollPosition | null = null;

  private debouncedUpdatePreview = debounce((val: string) => {
    this.previewValue = val;
  }, 150);

  private handleGlobalKeydown = (e: KeyboardEvent): void => {
    if (e.key === "Escape") {
      if (this.isHelpOpen) {
        this.toggleHelp(false);
      }
      if (this.isExtensionMenuOpen) {
        this.toggleExtensionMenu(false);
      }
      if (this.isActionMenuOpen) {
        this.toggleActionMenu(false);
      }
    }
  };

  private handleGlobalClick = (e: MouseEvent): void => {
    const path = e.composedPath();

    if (this.isExtensionMenuOpen) {
      const extContainer = this.renderRoot?.querySelector(
        ".markdown-editor-preview__extension-menu-container",
      );
      if (extContainer && !path.includes(extContainer)) {
        this.toggleExtensionMenu(false);
      }
    }

    if (this.isActionMenuOpen) {
      const actionContainer = this.renderRoot?.querySelector(
        ".markdown-editor-preview__action-menu-container",
      );
      if (actionContainer && !path.includes(actionContainer)) {
        this.toggleActionMenu(false);
      }
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.previewValue = this.value;
    this.syncTheme();
    this.disconnectThemeObserver = observeThemeChanges(() => {
      this.syncTheme();
    });
    this.addEventListener("keydown", this.handleGlobalKeydown);
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this.handleGlobalKeydown);
      window.addEventListener("click", this.handleGlobalClick);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.disconnectThemeObserver?.();
    this.removeEventListener("keydown", this.handleGlobalKeydown);
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this.handleGlobalKeydown);
      window.removeEventListener("click", this.handleGlobalClick);
    }
  }

  override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);

    if (changedProperties.has("value")) {
      this.previewValue = this.value;
    }

    if (
      changedProperties.has("themeMode") ||
      changedProperties.has("darkTheme") ||
      changedProperties.has("lightTheme")
    ) {
      this.syncTheme();
    }

    if (changedProperties.has("height")) {
      if (this.style) {
        this.style.height = this.effectiveHeight || "";
      }
    }

    if (changedProperties.has("mode")) {
      if (this.mode === "edit" || this.mode === "split") {
        this.refreshEditor();
        if (typeof queueMicrotask !== "undefined") {
          queueMicrotask(() => this.refreshEditor());
        }
      }
    }
  }

  /**
   * 外部からドキュメントテキストを設定し、プレビューも即時同期する。
   *
   * @param newValue 新しいテキスト
   */
  public setValue(newValue: string): void {
    this.value = newValue;
    this.debouncedUpdatePreview.cancel();
    this.previewValue = newValue;
  }

  /**
   * ホスト要素および子コンポーネントのテーマを同期する。
   */
  public syncTheme(): void {
    const isDark = resolveThemeMode(this.themeMode, this);
    this.currentTheme = isDark ? "dark" : "light";
    applyHostThemeSync(this, isDark, this.darkTheme, this.lightTheme);
  }

  /**
   * 表示モードを変更する。
   *
   * @param newMode 新しい表示モード
   */
  public setMode(newMode: MarkdownDisplayMode): void {
    if (newMode === "split" && !this.allowSplit) {
      return;
    }
    if (newMode === "preview" || newMode === "split") {
      this.debouncedUpdatePreview.flush();
      this.previewValue = this.value;
    }
    if (newMode !== "split") {
      this.pendingSyncPosition = null;
    }
    if (this._mode === newMode) return;
    this.mode = newMode;
    this.dispatchEvent(
      new CustomEvent("mode-change", {
        detail: { mode: this.mode },
        bubbles: true,
        composed: true,
      }),
    );

    if (newMode === "edit" || newMode === "split") {
      this.refreshEditor();
      if (typeof queueMicrotask !== "undefined") {
        queueMicrotask(() => this.refreshEditor());
      }
    }
  }

  /**
   * エディタからのテキスト変更イベントをハンドリングする。
   *
   * @param newValue 変更後のテキスト
   */
  public handleEditorChange(newValue: string): void {
    if (!this._mode) {
      this._mode = "edit";
    }
    this.value = newValue;
    this.debouncedUpdatePreview(newValue);
    this.dispatchEvent(
      new CustomEvent("markdown-change", {
        detail: { value: newValue },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onEditorInput = (e: Event): void => {
    const customEvt = e as CustomEvent<{ value: string }>;
    this.handleEditorChange(customEvt.detail.value);
  };

  private onEditorPositionChange = (e: Event): void => {
    const customEvt = e as CustomEvent<EditorScrollPosition>;
    this.handleEditorPositionChange(customEvt.detail);
  };

  private onPreviewRendered = (): void => {
    void this.handlePreviewRendered();
  };

  /**
   * エディタの編集位置・スクロール位置変更を受信し、スプリットモード時のプレビュー追従を制御する。
   */
  public handleEditorPositionChange(position: EditorScrollPosition): void {
    if (this.mode !== "split") return;

    const preview = this.previewElement;
    const isPreviewPending =
      this.previewValue !== this.value || Boolean(preview?.isLoading);

    if (position.source === "cursor" && isPreviewPending) {
      this.pendingSyncPosition = position;
      return;
    }

    if (
      position.source === "scroll" &&
      (isPreviewPending || this.pendingSyncPosition !== null)
    ) {
      return;
    }

    this.pendingSyncPosition = null;
    preview?.scrollToSourceLine(position);
  }

  /**
   * プレビュー再描画完了時に保留中の編集位置へスクロール追従させる。
   */
  public async handlePreviewRendered(): Promise<void> {
    if (this.mode !== "split" || !this.pendingSyncPosition) return;

    const position = this.pendingSyncPosition;
    this.pendingSyncPosition = null;
    const preview = this.previewElement;
    if (!preview) return;

    await preview.updateComplete;
    preview.scrollToSourceLine(position);
  }

  /**
   * Markdown 書式ツールバーのアクションを実行する。
   *
   * @param action Markdown アクション種別
   */
  public handleToolbarAction(action: MarkdownActionType): void {
    const editor = this.renderRoot?.querySelector(
      "markdown-editor",
    ) as MarkdownEditor | null;
    if (editor) {
      editor.insertMarkdown(action);
    } else {
      // Node.js テスト環境等で shadowRoot 内の子要素が未接続の場合のフォールバック
      const mockTemplates: Record<string, string> = {
        heading: "### 見出し",
        bold: "**太字**",
        "bullet-list": "- リスト",
        "ordered-list": "1. リスト",
        "task-list": "- [ ] タスク",
        quote: "> 引用",
        code: "`code`",
        link: "[リンク](url)",
        table: "| 列1 | 列2 |\n| --- | --- |\n| 値1 | 値2 |",
      };
      const textToInsert = mockTemplates[action] || action;
      this.value = this.value ? `${this.value}\n${textToInsert}` : textToInsert;
      this.handleEditorChange(this.value);
    }
  }

  /**
   * エディタへ指定された構文テンプレート文字列を挿入する。
   *
   * @param template 挿入対象の構文文字列
   */
  public insertTemplateText(template: string): void {
    const editor = this.renderRoot?.querySelector(
      "markdown-editor",
    ) as MarkdownEditor | null;
    if (editor) {
      editor.insertTemplate(template);
    } else {
      // Node.js テスト環境等で shadowRoot 内の子要素が未接続の場合のフォールバック
      this.value = this.value ? `${this.value}\n${template}` : template;
      this.handleEditorChange(this.value);
    }
  }

  /**
   * 拡張機能のツールバーアクションを実行する。
   *
   * @param ext 拡張機能定義
   */
  public handleExtensionAction(ext: MarkdownFeatureExtension): void {
    this.insertTemplateText(ext.template);
  }

  /**
   * 構文ヘルプモーダルの開閉を切り替える。
   *
   * @param open 指定した開閉状態（省略時はトグル）
   */
  public toggleHelp(open?: boolean): void {
    this.isHelpOpen = open ?? !this.isHelpOpen;
  }

  /**
   * 構文ヘルプダイアログから拡張機能のテンプレートを挿入し、ヘルプを閉じる。
   *
   * @param ext 拡張機能定義
   */
  public insertExtensionTemplate(ext: MarkdownFeatureExtension): void {
    this.handleExtensionAction(ext);
    this.toggleHelp(false);
  }

  /**
   * 拡張機能ドロップダウンメニューの開閉を切り替える。
   *
   * @param open 指定した開閉状態（省略時はトグル）
   */
  public toggleExtensionMenu(open?: boolean): void {
    const dropdown = this.renderRoot?.querySelector<
      HTMLElement & { open: boolean }
    >(".markdown-editor-preview__extension-menu-dropdown");
    if (dropdown) {
      dropdown.open = open ?? !dropdown.open;
      this.isExtensionMenuOpen = dropdown.open;
    } else {
      this.isExtensionMenuOpen = open ?? !this.isExtensionMenuOpen;
    }
  }

  /**
   * 拡張機能ドロップダウンメニューの項目選択イベントをハンドリングする。
   *
   * @param event wa-select カスタムイベント
   */
  public handleExtensionMenuSelect(
    event: CustomEvent<{ item: { value: string } }>,
  ): void {
    const value = event.detail.item.value;
    if (!value) return;

    if (value.startsWith("sub:")) {
      const parts = value.split(":");
      const extId = parts[1];
      const subId = parts[2];
      const ext = this.extensions.find((e) => e.id === extId);
      const sub = ext?.subItems?.find((s) => s.id === subId);
      if (sub) {
        this.insertTemplateText(sub.template);
      }
    } else if (value.startsWith("ext:")) {
      const extId = value.slice("ext:".length);
      const ext = this.extensions.find((e) => e.id === extId);
      if (ext) {
        this.insertTemplateText(ext.template);
      }
    } else if (value.startsWith("action:")) {
      const action = value.slice("action:".length) as MarkdownActionType;
      this.handleToolbarAction(action);
    }
  }

  /**
   * エディタ操作メニュー（右端ドロップダウン）の開閉を切り替える。
   *
   * @param open 指定した開閉状態（省略時はトグル）
   */
  public toggleActionMenu(open?: boolean): void {
    const dropdown = this.renderRoot?.querySelector<
      HTMLElement & { open: boolean }
    >(".markdown-editor-preview__action-menu-dropdown");
    if (dropdown) {
      dropdown.open = open ?? !dropdown.open;
      this.isActionMenuOpen = dropdown.open;
    } else {
      this.isActionMenuOpen = open ?? !this.isActionMenuOpen;
    }
  }

  /**
   * エディタ操作メニュー内の項目選択イベントをハンドリングする。
   *
   * @param event wa-select カスタムイベント
   */
  public async handleActionMenuSelect(
    event: CustomEvent<{ item: { value: string } }>,
  ): Promise<void> {
    const value = event.detail.item.value;
    if (value === "copy") {
      await this.handleMenuCopyAction();
    } else if (value === "format") {
      await this.handleMenuFormatAction();
    } else if (value === "help") {
      this.handleMenuHelpAction();
    } else if (value === "delete") {
      this.handleMenuDeleteAction();
    } else if (value.startsWith("command:")) {
      const index = parseInt(value.slice("command:".length), 10);
      this.handleMenuCustomCommand(index);
    }
  }

  /**
   * 指定されたインデックスのカスタムコマンドを実行し、定義されたイベントを発火する。
   *
   * @param index コマンドインデックス (0〜9)
   */
  public handleMenuCustomCommand(index: number): void {
    const cmd = this.commands[index];
    if (!cmd) return;
    this.dispatchEvent(
      new CustomEvent(cmd.eventName, {
        detail: { value: this.value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * エディタメニュー内から削除アクションを実行し、markdown-delete イベントを発火する。
   */
  public handleMenuDeleteAction(): void {
    this.dispatchEvent(
      new CustomEvent("markdown-delete", {
        detail: { value: this.value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * エディタメニュー内から構文ヘルプモーダルを開き、メニューを閉じる。
   */
  public handleMenuHelpAction(): void {
    this.toggleActionMenu(false);
    this.toggleHelp(true);
  }

  /**
   * エディタメニュー内から Markdown の Raw データをクリップボードへコピーし、メニューを閉じる。
   */
  public async handleMenuCopyAction(): Promise<void> {
    this.toggleActionMenu(false);
    const textToCopy = this.editorElement?.getValue() ?? this.value;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(textToCopy);
    }
    this.dispatchEvent(
      new CustomEvent("markdown-copy", {
        detail: { value: textToCopy },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * Markdown フォーマッターを実行し、テキストを更新する。
   */
  public async handleMenuFormatAction(): Promise<void> {
    this.toggleActionMenu(false);
    const formatted = await formatMarkdown(this.value);
    this.setValue(formatted);
    this.handleEditorChange(formatted);
  }

  /**
   * 拡張機能メニュー項目を選択・挿入し、メニューを閉じる。
   *
   * @param ext 拡張機能定義
   */
  public selectExtensionMenuItem(ext: MarkdownFeatureExtension): void {
    this.handleExtensionAction(ext);
    this.toggleExtensionMenu(false);
  }

  /**
   * ドロップダウンメニュー内から書式アクションを実行し、メニューを閉じる。
   *
   * @param action 書式アクション種別
   */
  public handleMenuToolbarAction(action: MarkdownActionType): void {
    this.handleToolbarAction(action);
    this.toggleExtensionMenu(false);
  }

  /**
   * @internal テスト互換用デリゲータ: ツールバーの主要書式アクションボタングループを描画する。
   */
  renderToolbarBasicActions() {
    return renderToolbarBasicActionsTemplate((action) =>
      this.handleToolbarAction(action),
    );
  }

  /**
   * @internal テスト互換用デリゲータ: ツールバーの二次的書式アクションボタングループを描画する。
   */
  renderToolbarSecondaryActions() {
    return renderToolbarSecondaryActionsTemplate((action) =>
      this.handleToolbarAction(action),
    );
  }

  /**
   * @internal テスト互換用デリゲータ: 拡張機能ドロップダウンメニューを描画する。
   */
  renderExtensionMenu() {
    return renderExtensionMenuTemplate(this.extensions, (e) =>
      this.handleExtensionMenuSelect(e),
    );
  }

  /**
   * @internal テスト互換用デリゲータ: 表示モード切替タブグループを描画する。
   */
  renderModeSwitchTabs() {
    return renderModeSwitchTabsTemplate(this.mode, this.allowSplit, (mode) =>
      this.setMode(mode),
    );
  }

  /**
   * @internal テスト互換用デリゲータ: エディタ操作メニューを描画する。
   */
  renderActionMenu() {
    return renderActionMenuTemplate({
      commands: this.commands,
      showDeleteButton: this.showDeleteButton,
      onSelect: (e) => this.handleActionMenuSelect(e),
    });
  }

  /**
   * ツールバーヘッダーを描画する。
   */
  private renderHeader() {
    const toolbar = renderToolbarTemplate({
      extensions: this.extensions,
      onAction: (action) => this.handleToolbarAction(action),
      onExtensionSelect: (e) => this.handleExtensionMenuSelect(e),
    });

    return html`
      <header class="markdown-editor-preview__header">
        <div class="markdown-editor-preview__header-left">
          ${this.mode !== "preview" ? toolbar : this.renderTitle()}
        </div>
        <div class="markdown-editor-preview__header-right">
          ${renderFormatButtonTemplate(this.mode, () =>
            this.handleMenuFormatAction(),
          )}
          ${this.renderModeSwitchTabs()} ${this.renderActionMenu()}
        </div>
      </header>
    `;
  }

  /**
   * プレビューモード時のヘッダータイトルを描画する。
   */
  private renderTitle() {
    if (!this.titleText || !this.titleText.trim()) {
      return nothing;
    }

    return html`
      <span class="markdown-editor-preview__title" title="${this.titleText}">
        ${this.titleText}
      </span>
    `;
  }

  /**
   * エディタおよびプレビューペイン領域を描画する。
   */
  private renderBody() {
    return html`
      <div class="markdown-editor-preview__body">
        <div
          class="markdown-editor-preview__pane markdown-editor-preview__pane--editor"
        >
          <markdown-editor
            data-theme=${this.currentTheme}
            .themeMode=${this.currentTheme}
            .darkTheme=${this.darkTheme}
            .lightTheme=${this.lightTheme}
            .value=${this.value}
            .customExtensions=${this.effectiveEditorExtensions}
            @markdown-change=${this.onEditorInput}
            @editor-position-change=${this.onEditorPositionChange}
          ></markdown-editor>
        </div>
        <div
          class="markdown-editor-preview__pane markdown-editor-preview__pane--preview"
        >
          <markdown-preview
            data-theme=${this.currentTheme}
            .themeMode=${this.currentTheme}
            .darkTheme=${this.darkTheme}
            .lightTheme=${this.lightTheme}
            .content=${this.previewValue}
            .includeSourceLines=${this.mode === "split"}
            .processorOptions=${this.effectiveProcessorOptions}
            @markdown-rendered=${this.onPreviewRendered}
          ></markdown-preview>
        </div>
      </div>
    `;
  }

  /**
   * 構文ヘルプモーダルを閉じる。
   */
  private handleCloseHelp(e: Event): void {
    e.preventDefault();
    e.stopPropagation();
    this.toggleHelp(false);
  }

  /**
   * @internal テスト互換用デリゲータ: 構文ヘルプダイアログ内の拡張機能・独自タグテーブルを描画する。
   */
  renderHelpExtensionTable() {
    return renderHelpExtensionTableTemplate(this.extensions, (ext) =>
      this.insertExtensionTemplate(ext),
    );
  }

  /**
   * @internal テスト互換用デリゲータ: 構文ヘルプダイアログ内の基本 Markdown 記法テーブルを描画する。
   */
  renderHelpBasicTable() {
    return renderHelpBasicTableTemplate();
  }

  /**
   * 構文ヘルプダイアログモーダルを描画する。
   */
  private renderHelpModal() {
    return renderHelpModalTemplate({
      isHelpOpen: this.isHelpOpen,
      extensions: this.extensions,
      onClose: (e) => this.handleCloseHelp(e),
      onInsertExtension: (ext) => this.insertExtensionTemplate(ext),
    });
  }

  override render() {
    const modeClass = `markdown-editor-preview--mode-${this.mode}`;
    const heightStyle = this.effectiveHeight
      ? `height: ${this.effectiveHeight};`
      : "";

    return html`
      <div
        class="markdown-editor-preview ${modeClass}"
        style=${heightStyle || nothing}
      >
        ${this.renderHeader()} ${this.renderBody()} ${this.renderHelpModal()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "markdown-editor-preview": MarkdownEditorPreview;
  }
}
