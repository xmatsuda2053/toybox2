import { LitElement, html, unsafeCSS, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import editorStyles from "./markdown-editor.scss?inline";
import {
  EditorView,
  lineNumbers,
  highlightActiveLineGutter,
  highlightSpecialChars,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  highlightActiveLine,
  keymap,
  type KeyBinding,
} from "@codemirror/view";
import { EditorState, Compartment, type Extension } from "@codemirror/state";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import {
  foldGutter,
  foldKeymap,
  indentOnInput,
  syntaxHighlighting,
  defaultHighlightStyle,
  bracketMatching,
} from "@codemirror/language";
import { markdown } from "@codemirror/lang-markdown";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  observeThemeChanges,
  resolveThemeMode,
  applyHostThemeSync,
} from "../utils/theme-sync.js";
import type {
  MarkdownDarkThemeVariant,
  MarkdownLightThemeVariant,
} from "../types.js";
import {
  applyMultiLineListPrefix,
  applyTemplateToSelection,
  getFallbackMarkdownText,
  getLinePrefixForAction,
  getSurroundingSyntax,
} from "./markdown-syntax.utils.js";
import {
  canScrollContainer,
  clampNumber,
  type EditorPositionSource,
  type EditorScrollPosition,
} from "../utils/scroll-sync.utils.js";

export interface EditorPositionMetrics {
  readonly source: EditorPositionSource;
  readonly lineNumber: number;
  readonly totalLines: number;
  readonly blockTop: number;
  readonly scrollTop: number;
  readonly scrollHeight: number;
  readonly clientHeight: number;
}

/**
 * CodeMirror の行・スクロール計測値から正規化された EditorScrollPosition を算出する純粋関数
 */
export function buildEditorPositionPayload(
  metrics: EditorPositionMetrics,
): EditorScrollPosition {
  const maxScrollTop = Math.max(0, metrics.scrollHeight - metrics.clientHeight);
  const scrollRatio =
    maxScrollTop > 0 ? clampNumber(metrics.scrollTop / maxScrollTop, 0, 1) : 0;
  const viewportRatio =
    metrics.clientHeight > 0
      ? clampNumber(
          (metrics.blockTop - metrics.scrollTop) / metrics.clientHeight,
          0,
          1,
        )
      : 0;

  return {
    source: metrics.source,
    lineNumber: Math.max(1, metrics.lineNumber),
    viewportRatio,
    scrollRatio,
    totalLines: Math.max(1, metrics.totalLines),
  };
}

/**
 * 拡張機能リストの浅い等価性（同一性または同等の要素並び）を検証する純粋関数
 */
function areExtensionsEqual(
  a?: readonly Extension[],
  b?: readonly Extension[],
): boolean {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  return a.every((item, i) => item === b[i]);
}

export type MarkdownActionType =
  | "heading"
  | "bold"
  | "italic"
  | "strikethrough"
  | "bullet-list"
  | "ordered-list"
  | "task-list"
  | "quote"
  | "code"
  | "link"
  | "table";

export interface MarkdownKeymapTarget {
  insertMarkdown: (action: MarkdownActionType) => void;
}

/**
 * Markdown ショートカット用の CodeMirror キーマップ定義を生成する純粋関数
 *
 * @param target Markdown アクション実行対象
 * @returns KeyBinding 配列
 */
export function createMarkdownKeymap(
  target: MarkdownKeymapTarget,
): readonly KeyBinding[] {
  return [
    {
      key: "Mod-b",
      run: () => {
        target.insertMarkdown("bold");
        return true;
      },
    },
    {
      key: "Mod-i",
      run: () => {
        target.insertMarkdown("italic");
        return true;
      },
    },
    {
      key: "Mod-Shift-x",
      run: () => {
        target.insertMarkdown("strikethrough");
        return true;
      },
    },
    {
      key: "Mod-Shift-t",
      run: () => {
        target.insertMarkdown("table");
        return true;
      },
    },
  ];
}

/**
 * Markdown エディタコンポーネント (<markdown-editor>)
 *
 * CodeMirror 6 を Shadow DOM 内に統合し、オフライン環境で
 * GFM シンタックスハイライト、行番号、編集履歴、拡張機能注入（DI）を提供する。
 */
@customElement("markdown-editor")
export class MarkdownEditor extends LitElement {
  public static override styles = unsafeCSS(editorStyles);

  /** エディタのドキュメントテキスト */
  @property({ type: String })
  public value = "";

  /** 編集不可フラグ */
  @property({ type: Boolean })
  public disabled = false;

  /** テーマモード ("light" | "dark" | "auto") */
  @property({ type: String })
  public themeMode: "light" | "dark" | "auto" = "auto";

  /** ダークモードスタイル種別 ("contrast" | "soft") */
  @property({ type: String, attribute: "dark-theme" })
  public darkTheme: MarkdownDarkThemeVariant = "contrast";

  /** ライトモードスタイル種別 ("default") */
  @property({ type: String, attribute: "light-theme" })
  public lightTheme: MarkdownLightThemeVariant = "default";

  /** 外部から注入する追加の CodeMirror 拡張 (Open-Closed Principle) */
  @property({ attribute: false })
  public customExtensions: Extension[] = [];

  @query(".markdown-editor__container")
  private containerElement?: HTMLDivElement;

  private editorView?: EditorView;
  private disconnectThemeObserver?: () => void;
  private themeCompartment = new Compartment();
  private disabledCompartment = new Compartment();
  private customExtensionsCompartment = new Compartment();
  private lastAppliedDarkMode = false;
  private lastInternalValue: string | null = null;
  private isExternalSync = false;
  private resizeObserver?: ResizeObserver;
  private scrollRafId: number | null = null;
  private cursorRafId: number | null = null;
  private cleanupScrollListener?: () => void;

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncTheme(false);
    this.disconnectThemeObserver = observeThemeChanges(() => {
      if (this.isDarkMode !== this.lastAppliedDarkMode) {
        this.syncTheme(true);
      }
    });

    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
            this.refresh();
          }
        }
      });
      this.resizeObserver.observe(this);
    }
  }

  override firstUpdated(): void {
    this.initEditor();
  }

  override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);

    if (changedProperties.has("value")) {
      this.syncExternalValue();
    }

    this.handleDynamicReconfigure(changedProperties);
  }

  /**
   * 外部からの value 変更をエディタビューへ安全に反映する。
   * エディタがフォーカス中（編集中）の場合は最新入力を保護し、
   * 非フォーカス時でもカーソル位置（selection）をクランプ保持する。
   */
  private syncExternalValue(): void {
    if (!this.editorView) return;

    if (
      this.lastInternalValue !== null &&
      this.value === this.lastInternalValue
    ) {
      this.lastInternalValue = null;
      return;
    }
    this.lastInternalValue = null;

    if (this.editorView.hasFocus) {
      return;
    }

    const currentDoc = this.editorView.state.doc.toString();
    if (this.value === currentDoc) {
      return;
    }

    const currentSelection = this.editorView.state.selection;
    const newLength = this.value.length;
    const selection = currentSelection?.main
      ? {
          anchor: Math.min(currentSelection.main.anchor, newLength),
          head: Math.min(currentSelection.main.head, newLength),
        }
      : undefined;

    this.dispatchExternalChange(() => {
      this.editorView?.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: this.value },
        ...(selection ? { selection } : {}),
      });
    });
  }

  /**
   * テーマや拡張機能の変更を検知し、実質的な差分がある場合のみ再構成を実行する。
   */
  private handleDynamicReconfigure(changedProperties: PropertyValues): void {
    if (!this.editorView) return;

    const prevExtensions = changedProperties.get("customExtensions") as
      Extension[] | undefined;
    const extensionsChanged =
      changedProperties.has("customExtensions") &&
      !areExtensionsEqual(prevExtensions, this.customExtensions);

    const themeChanged =
      (changedProperties.has("themeMode") &&
        this.themeMode !== changedProperties.get("themeMode")) ||
      this.isDarkMode !== this.lastAppliedDarkMode;

    const variantChanged =
      changedProperties.has("darkTheme") || changedProperties.has("lightTheme");

    const disabledChanged = changedProperties.has("disabled");

    if (
      themeChanged ||
      extensionsChanged ||
      disabledChanged ||
      variantChanged
    ) {
      this.syncTheme(true);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.disconnectThemeObserver?.();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.cleanupScrollListener?.();
    this.cleanupScrollListener = undefined;
    this.cancelPendingPositionFrames();
    this.editorView?.destroy();
    this.editorView = undefined;
  }

  /**
   * 現在ダークモードが有効かどうかを取得する。
   */
  public get isDarkMode(): boolean {
    return resolveThemeMode(this.themeMode, this);
  }

  /**
   * ホスト要素のテーマ属性およびクラスを同期し、必要に応じてエディタを再構成する。
   */
  public syncTheme(reconfigureEditor = false): void {
    applyHostThemeSync(this, this.isDarkMode, this.darkTheme, this.lightTheme);

    if (reconfigureEditor && this.editorView) {
      this.reconfigureEditor();
    } else {
      this.lastAppliedDarkMode = this.isDarkMode;
    }
  }

  /**
   * CodeMirror 拡張機能のリストを組み立てる。
   */
  private buildExtensions(): Extension[] {
    this.lastAppliedDarkMode = this.isDarkMode;
    return [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightSpecialChars(),
      history(),
      foldGutter(),
      drawSelection(),
      dropCursor(),
      EditorState.allowMultipleSelections.of(true),
      indentOnInput(),
      syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
      bracketMatching(),
      rectangularSelection(),
      crosshairCursor(),
      highlightActiveLine(),
      keymap.of([
        indentWithTab,
        ...createMarkdownKeymap(this),
        ...defaultKeymap,
        ...historyKeymap,
        ...foldKeymap,
      ]),
      markdown(),
      EditorView.lineWrapping,
      EditorView.updateListener.of((update) => {
        if (this.isExternalSync) {
          return;
        }
        if (update.docChanged) {
          const newValue = update.state.doc.toString();
          this.handleInternalDocChange(newValue);
        }
        if (update.docChanged || update.selectionSet) {
          this.scheduleCursorPositionEmit();
        }
      }),
      this.disabledCompartment.of(
        this.disabled ? EditorState.readOnly.of(true) : [],
      ),
      this.themeCompartment.of(this.isDarkMode ? oneDark : []),
      this.customExtensionsCompartment.of(this.customExtensions || []),
    ];
  }

  /**
   * CodeMirror 6 エディタビューを初期化する。
   */
  private initEditor(): void {
    if (!this.containerElement) return;

    this.cleanupScrollListener?.();
    this.cleanupScrollListener = undefined;
    this.editorView?.destroy();

    const startState = EditorState.create({
      doc: this.value,
      extensions: this.buildExtensions(),
    });

    this.editorView = new EditorView({
      state: startState,
      parent: this.containerElement,
      root: (this.shadowRoot as unknown as Document) ?? document,
    });
    this.bindScrollSyncListener(this.editorView);
  }

  private cancelPendingPositionFrames(): void {
    if (typeof cancelAnimationFrame !== "function") return;
    if (this.scrollRafId !== null) {
      cancelAnimationFrame(this.scrollRafId);
      this.scrollRafId = null;
    }
    if (this.cursorRafId !== null) {
      cancelAnimationFrame(this.cursorRafId);
      this.cursorRafId = null;
    }
  }

  private bindScrollSyncListener(view: EditorView): void {
    const scroller = view.scrollDOM;
    const onScroll = (): void => {
      this.scheduleScrollPositionEmit();
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    this.cleanupScrollListener = () => {
      scroller.removeEventListener("scroll", onScroll);
    };
  }

  private scheduleCursorPositionEmit(): void {
    if (typeof requestAnimationFrame !== "function") {
      this.emitCursorPosition();
      return;
    }
    if (this.cursorRafId !== null) {
      cancelAnimationFrame(this.cursorRafId);
    }
    this.cursorRafId = requestAnimationFrame(() => {
      this.cursorRafId = null;
      this.emitCursorPosition();
    });
  }

  private scheduleScrollPositionEmit(): void {
    if (typeof requestAnimationFrame !== "function") {
      this.emitScrollPosition();
      return;
    }
    if (this.scrollRafId !== null) return;
    this.scrollRafId = requestAnimationFrame(() => {
      this.scrollRafId = null;
      this.emitScrollPosition();
    });
  }

  private emitPositionSnapshot(
    source: "cursor" | "scroll",
    getLineAndBlockTop: (view: EditorView) => {
      lineNumber: number;
      blockTop: number;
    },
    hasValidViewport: (scroller: HTMLElement) => boolean,
  ): void {
    const view = this.editorView;
    if (!view) return;
    const scroller = view.scrollDOM;
    if (!hasValidViewport(scroller)) {
      return;
    }

    try {
      const { lineNumber, blockTop } = getLineAndBlockTop(view);
      const payload = buildEditorPositionPayload({
        source,
        lineNumber,
        totalLines: view.state.doc.lines,
        blockTop,
        scrollTop: scroller.scrollTop,
        scrollHeight: scroller.scrollHeight,
        clientHeight: scroller.clientHeight,
      });
      this.notifyPositionChange(payload);
    } catch {
      // 未計測・非表示状態での位置取得失敗時はスキップする
    }
  }

  private emitCursorPosition(): void {
    this.emitPositionSnapshot(
      "cursor",
      (view) => {
        const head = view.state.selection.main.head;
        const line = view.state.doc.lineAt(head);
        const block = view.lineBlockAt(head);
        return { lineNumber: line.number, blockTop: block.top };
      },
      (scroller) => scroller.clientHeight > 0,
    );
  }

  private emitScrollPosition(): void {
    this.emitPositionSnapshot(
      "scroll",
      (view) => {
        const block = view.lineBlockAtHeight(view.scrollDOM.scrollTop);
        const line = view.state.doc.lineAt(block.from);
        return { lineNumber: line.number, blockTop: block.top };
      },
      (scroller) =>
        canScrollContainer(scroller.scrollHeight, scroller.clientHeight),
    );
  }

  /**
   * 拡張機能・テーマ設定の変更を Compartment 経由でエディタビューへ動的に再適用する。
   * エディタインスタンスを破棄（destroy）しないため、カーソル位置・履歴・フォーカスが保護される。
   */
  private reconfigureEditor(): void {
    if (!this.editorView) return;

    this.lastAppliedDarkMode = this.isDarkMode;
    this.editorView.dispatch({
      effects: [
        this.themeCompartment.reconfigure(this.isDarkMode ? oneDark : []),
        this.disabledCompartment.reconfigure(
          this.disabled ? EditorState.readOnly.of(true) : [],
        ),
        this.customExtensionsCompartment.reconfigure(
          this.customExtensions || [],
        ),
      ],
    });
  }

  /**
   * 現在のエディタのテキストを取得する。
   */
  public getValue(): string {
    if (this.editorView) {
      return this.editorView.state.doc.toString();
    }
    return this.value;
  }

  /**
   * エディタ内部の入力・変更によるドキュメント更新を処理する。
   * 内部起因の更新フラグ（lastInternalValue）を保持してから value を更新し、
   * 外部への変更通知を発火する。
   *
   * @param newValue 更新後のドキュメント文字列
   */
  public handleInternalDocChange(newValue: string): void {
    this.lastInternalValue = newValue;
    this.value = newValue;
    this.notifyChange(newValue);
  }

  /**
   * 外部からのドキュメント更新 dispatch を実行し、同期中の意図しない変更イベント発火を抑止する。
   */
  private dispatchExternalChange(dispatchFn: () => void): void {
    this.isExternalSync = true;
    try {
      dispatchFn();
    } finally {
      this.isExternalSync = false;
    }
  }

  /**
   * エディタの Viewport および DOM 計測を強制的に再実行し、最新値との同期を保証する。
   * display: none や非表示タブから復帰した際に呼び出す。
   */
  public refresh(): void {
    if (!this.editorView) return;

    const currentDoc = this.editorView.state.doc.toString();
    if (this.value !== currentDoc) {
      this.dispatchExternalChange(() => {
        this.editorView?.dispatch({
          changes: { from: 0, to: currentDoc.length, insert: this.value },
        });
      });
    }

    this.editorView.requestMeasure();
  }

  public setValue(newValue: string): void {
    this.lastInternalValue = null;
    this.value = newValue;
    if (this.editorView) {
      const currentDoc = this.editorView.state.doc.toString();
      if (newValue !== currentDoc) {
        this.dispatchExternalChange(() => {
          this.editorView?.dispatch({
            changes: { from: 0, to: currentDoc.length, insert: newValue },
          });
        });
      }
    }
  }

  /**
   * 行頭プレフィックスを単行または複数行にディスパッチする。
   */
  private dispatchLinePrefix(
    view: EditorView,
    from: number,
    to: number,
    linePrefix: string,
  ): void {
    const state = view.state;
    const startLine = state.doc.lineAt(from);
    const endLine = state.doc.lineAt(to);

    if (startLine.number === endLine.number) {
      view.dispatch({
        changes: {
          from: startLine.from,
          to: startLine.from,
          insert: linePrefix,
        },
        selection: { anchor: from + linePrefix.length },
      });
      view.focus();
      return;
    }

    const changes: { from: number; to: number; insert: string }[] = [];
    let insertedCount = 0;
    for (let i = startLine.number; i <= endLine.number; i++) {
      const line = state.doc.line(i);
      if (line.text.trim().length > 0) {
        changes.push({ from: line.from, to: line.from, insert: linePrefix });
        insertedCount++;
      }
    }

    view.dispatch({
      changes,
      selection: {
        anchor: from + linePrefix.length,
        head: to + insertedCount * linePrefix.length,
      },
    });
    view.focus();
  }

  /**
   * 指定された構文アクションに基づいて Markdown テキストを挿入または選択範囲をラップする。
   *
   * @param action Markdown アクション種別
   */
  public insertMarkdown(action: MarkdownActionType): void {
    if (this.disabled) return;

    if (!this.editorView) {
      const isList =
        action === "bullet-list" ||
        action === "ordered-list" ||
        action === "task-list";
      if (this.value && this.value.includes("\n") && isList) {
        this.value = applyMultiLineListPrefix(action, this.value);
      } else {
        this.value = getFallbackMarkdownText(action, this.value);
      }
      this.notifyChange(this.value);
      return;
    }

    const view = this.editorView;
    const state = view.state;
    const { from, to } = state.selection.main;
    const linePrefix = getLinePrefixForAction(action);

    if (linePrefix !== null) {
      this.dispatchLinePrefix(view, from, to, linePrefix);
      return;
    }

    const selectedText = state.sliceDoc(from, to);
    const isPrecededByNewline =
      from === 0 || state.sliceDoc(from - 1, from) === "\n";
    const { insertText, anchor, head } = getSurroundingSyntax(
      action,
      selectedText,
      from,
      to,
      isPrecededByNewline,
    );

    this.dispatchChangeAndFocus(view, from, to, insertText, { anchor, head });
  }

  /**
   * 拡張機能などの構文テンプレートをエディタに挿入する。
   * 選択中の文字列が存在する場合は、テンプレートの対応箇所に選択文字列を埋め込んで挿入する。
   *
   * @param template 構文テンプレート (例: ":badge[ラベル]:", "/// info\n\n///", "/red:テキスト/")
   */
  public insertTemplate(template: string): void {
    if (this.disabled) return;

    if (!this.editorView) {
      const textToInsert = applyTemplateToSelection(template, "");
      this.value = this.value ? `${this.value}\n${textToInsert}` : textToInsert;
      this.notifyChange(this.value);
      return;
    }

    const view = this.editorView;
    const state = view.state;
    const { from, to } = state.selection.main;
    const selectedText = state.sliceDoc(from, to);

    const insertText = applyTemplateToSelection(template, selectedText);

    const newAnchor = from + insertText.length;
    this.dispatchChangeAndFocus(view, from, to, insertText, {
      anchor: newAnchor,
      head: newAnchor,
    });
  }

  /**
   * 指定した範囲へのテキスト挿入と選択範囲更新を行い、フォーカスを当てる内部ヘルパー
   */
  private dispatchChangeAndFocus(
    view: EditorView,
    from: number,
    to: number,
    insert: string,
    selection: { anchor: number; head?: number },
  ): void {
    view.dispatch({
      changes: { from, to, insert },
      selection,
    });
    view.focus();
  }

  /**
   * テキスト変更カスタムイベントを発火する。
   */
  public notifyChange(newValue: string): void {
    this.dispatchEvent(
      new CustomEvent("markdown-change", {
        detail: { value: newValue },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * 編集位置・スクロール位置変更カスタムイベントを発火する。
   */
  public notifyPositionChange(position: EditorScrollPosition): void {
    this.dispatchEvent(
      new CustomEvent("editor-position-change", {
        detail: position,
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * エディタへフォーカスを当てる。
   */
  public override focus(): void {
    this.editorView?.focus();
  }

  override render() {
    return html`
      <div class="markdown-editor">
        <div class="markdown-editor__container"></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "markdown-editor": MarkdownEditor;
  }
}
