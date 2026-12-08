import {
  html,
  unsafeCSS,
  type HTMLTemplateResult,
  type PropertyValues,
} from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "@shared/components/search-input";
import "@shared/components/markdown";
import type { SearchInputEventDetail } from "@shared/components/search-input";
import type {
  MarkdownDisplayMode,
  MarkdownEditorCommand,
} from "@shared/components/markdown";
import type {
  NoteItemRecord,
  NotesManagerController,
} from "@/types/view/ui.types.js";
import {
  SubscriberElement,
  WithNotesController,
  WithTaskController,
} from "@/utils/controller-consumers.mixin.js";
import {
  extractNoteTitle,
  filterNotes,
  sortNotesByCreatedAtAsc,
} from "./notes-view.utils.js";
import {
  KeyedDebounceManager,
  DeleteDialogState,
  extractSearchQuery,
} from "@/utils/view-state.utils.js";
import styles from "./notes-view.scss?inline";

/**
 * ノート（Notes）コンポーネント (NotesView)
 *
 * タスクに紐づく複数ページのメモ・備忘録を水平タブ（wa-tab-group）で管理し、
 * 統合 Markdown エディタによる編集・自動保存・削除・検索機能を提供する。
 *
 * @export
 * @class NotesView
 * @extends {WithNotesController(WithTaskController(SubscriberElement))}
 */
@customElement("notes-view")
export class NotesView extends WithNotesController(
  WithTaskController(SubscriberElement),
) {
  public static override styles = unsafeCSS(styles);

  private static readonly NOTE_COMMANDS: readonly MarkdownEditorCommand[] = [
    { label: "ジャンプ用タグをコピー", eventName: "copy-jump-tag" },
  ];

  @property({ type: String, attribute: "data-theme", reflect: true })
  public theme: string = "light";

  private _controller?: NotesManagerController;

  /** 外部から注入されるノート管理コントローラー（未指定時は Context の notesController を使用） */
  @property({ attribute: false })
  public get controller(): NotesManagerController | undefined {
    return this._controller;
  }

  public set controller(value: NotesManagerController | undefined) {
    this._controller = this.subscriber.bind<NotesManagerController>(
      "injectedNotesController",
      this._controller,
      value,
    );
  }

  /** タブにノートID（#番号）を表示するかどうか */
  @property({ type: Boolean })
  public showTabId: boolean = true;

  /** コピーするジャンプ用タグの種別（"note": #(ID){title} / "scratch": #<ID>{title}） */
  @property({ type: String })
  public jumpTagType: "note" | "scratch" = "note";

  @state()
  public searchQuery: string = "";

  @state()
  public activeNoteId?: number;

  @state()
  public isDeleteDialogOpen: boolean = false;

  @state()
  public deletingNoteId?: number;

  @state()
  public isAddDialogOpen: boolean = false;

  @state()
  public inputTitle: string = "";

  @state()
  public noteModeMap: Map<number, MarkdownDisplayMode> = new Map();

  private readonly debounceManager = new KeyedDebounceManager();

  private readonly deleteDialog = new DeleteDialogState();

  /** 現在アクティブなコントローラーを取得する */
  public get activeController(): NotesManagerController | undefined {
    return this.controller ?? this.notesController;
  }

  /** ソート済み全ノート一覧を取得する */
  public get effectiveNotes(): NoteItemRecord[] {
    const raw = this.activeController?.state ?? [];
    return sortNotesByCreatedAtAsc(raw);
  }

  /** 検索クエリで絞り込まれたノート一覧を取得する */
  public get filteredNotes(): NoteItemRecord[] {
    return filterNotes(this.effectiveNotes, this.searchQuery);
  }

  /** 現在有効なアクティブNoteIDを取得する */
  public get effectiveActiveNoteId(): number | undefined {
    const filtered = this.filteredNotes;
    if (filtered.length === 0) {
      return undefined;
    }

    if (
      this.activeNoteId !== undefined &&
      filtered.some((n) => n.id === this.activeNoteId)
    ) {
      return this.activeNoteId;
    }

    return filtered[0]?.id;
  }

  /** 現在アクティブなノートオブジェクトを取得する */
  public get activeNote(): NoteItemRecord | undefined {
    const activeId = this.effectiveActiveNoteId;
    if (activeId === undefined) return undefined;
    return this.filteredNotes.find((n) => n.id === activeId);
  }

  /** 現在アクティブなノートの表示モードを取得する（新規追加直後は 'edit'） */
  public get currentEditorMode(): MarkdownDisplayMode {
    const targetId = this.effectiveActiveNoteId ?? this.activeNoteId;
    if (targetId !== undefined && this.noteModeMap.has(targetId)) {
      return this.noteModeMap.get(targetId)!;
    }
    return "preview";
  }

  private lastTaskId?: number;

  override willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    if (!this.controller) {
      const parentTaskId = this.taskController?.state?.id;
      if (this.lastTaskId !== parentTaskId) {
        this.lastTaskId = parentTaskId;
        this.noteModeMap.clear();
        this.activeNoteId = undefined;
      }
      if (
        this.notesController &&
        parentTaskId !== undefined &&
        this.notesController.taskId !== parentTaskId
      ) {
        this.notesController.setTaskId(parentTaskId);
      }
    }
  }

  protected override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    const select = this.renderRoot?.querySelector("wa-select") as
      | (HTMLElement & {
          value?: string;
          displayLabel?: string;
          selectionChanged?: () => void;
        })
      | null;
    if (select) {
      const activeId = this.effectiveActiveNoteId;
      if (activeId !== undefined) {
        const strId = String(activeId);
        if (select.value !== strId) {
          select.value = strId;
        }
      }
      const options = Array.from(
        select.querySelectorAll<
          HTMLElement & { selected?: boolean; value?: string }
        >("wa-option"),
      );
      for (const opt of options) {
        opt.selected = opt.value === String(activeId);
      }
      select.selectionChanged?.();
      const activeNote = this.activeNote;
      if (activeNote) {
        const title = activeNote.title || extractNoteTitle(activeNote.value);
        const prefix =
          this.showTabId && activeNote.id !== undefined
            ? `#${activeNote.id} `
            : "";
        select.displayLabel = `${prefix}${title}`;
      }
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.debounceManager.clear();
  }

  /** 全ノートのエディタモードをプレビューモードへリセットする */
  public resetModesToPreview(): void {
    this.noteModeMap.clear();
    this.requestUpdate();
  }

  /**
   * ジャンプ用タグのクリップボードコピーハンドラー
   */
  public handleCopyJumpTag = async (): Promise<void> => {
    const targetId = this.effectiveActiveNoteId;
    if (targetId === undefined) return;
    const activeNote = this.effectiveNotes.find((n) => n.id === targetId);
    if (!activeNote) return;

    const title = activeNote.title || extractNoteTitle(activeNote.value);
    const copyText =
      this.jumpTagType === "scratch"
        ? `#<${targetId}>{${title}}`
        : `#(${targetId}){${title}}`;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(copyText);
    }
  };

  /** 検索入力ハンドラー */
  public handleSearchInput = (
    eventOrQuery: CustomEvent<SearchInputEventDetail> | string,
  ): void => {
    this.searchQuery = extractSearchQuery(eventOrQuery);
  };

  /** ノート選択ハンドラー（別ノートへの切り替え時のみプレビューモードで初期化） */
  public handleSelectNote = (noteId: number): void => {
    if (
      this.searchQuery !== "" &&
      !this.filteredNotes.some((n) => n.id === noteId)
    ) {
      this.searchQuery = "";
    }
    if (this.activeNoteId !== noteId) {
      this.activeNoteId = noteId;
      this.noteModeMap.set(noteId, "preview");
    }
  };

  /** wa-select 変更ハンドラー */
  public handleSelectChange = (e: Event): void => {
    e.stopPropagation();
    const target = e.target as HTMLElement & { value?: string };
    const val = target?.value;
    if (val) {
      const id = Number(val);
      if (!isNaN(id)) {
        this.handleSelectNote(id);
      }
    }
  };

  /** エディタ表示モード変更ハンドラー */
  public handleModeChange = (mode: MarkdownDisplayMode): void => {
    const activeId = this.effectiveActiveNoteId;
    if (activeId !== undefined) {
      this.noteModeMap.set(activeId, mode);
      this.requestUpdate();
    }
  };

  /** 新規追加ダイアログを開く */
  public handleOpenAddDialog = (): void => {
    this.inputTitle = "";
    this.isAddDialogOpen = true;
  };

  /** 新規追加ダイアログを閉じる */
  public handleCloseAddDialog = (): void => {
    this.isAddDialogOpen = false;
    this.inputTitle = "";
  };

  /** タイトル入力変更ハンドラー */
  public handleTitleInput = (event: Event): void => {
    const target = event.target as
      (HTMLInputElement & { value?: string }) | null;
    this.inputTitle = target?.value ?? "";
  };

  /** タイトル入力欄でのキーダウンハンドラー（Enterで作成、IME確定Enter時は無視） */
  public handleTitleKeyDown = (event: KeyboardEvent): void => {
    if (event.isComposing || event.keyCode === 229) {
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      void this.handleConfirmAddNote();
    }
  };

  /** 新規ノート/スクラッチ作成確定ハンドラー */
  public handleConfirmAddNote = async (): Promise<void> => {
    const ctrl = this.activeController;
    if (!ctrl) return;

    const inputElem = this.renderRoot?.querySelector<
      HTMLElement & { value?: string }
    >(".notes-view__input-title");
    const rawTitle =
      inputElem?.value !== undefined && inputElem.value !== ""
        ? inputElem.value
        : this.inputTitle;
    const trimmed = rawTitle.trim();
    const title = trimmed || "(無題のメモ)";

    const newId = await ctrl.createNote({
      title,
      value: `## ${title}\n\n`,
    });

    if (newId !== undefined) {
      this.activeNoteId = newId;
      this.noteModeMap.set(newId, "edit");
    }

    this.handleCloseAddDialog();
  };

  /** 新規ノート作成ハンドラー（後方互換用: 初期値 "## Note\n\n"、エディタモード初期化） */
  public handleCreateNote = async (): Promise<void> => {
    const ctrl = this.activeController;
    if (!ctrl) return;

    const newId = await ctrl.createNote({
      value: "## Note\n\n",
    });

    if (newId !== undefined) {
      this.activeNoteId = newId;
      this.noteModeMap.set(newId, "edit");
    }
  };

  /** Markdown 内容変更ハンドラー（300ms デバウンス自動保存） */
  public handleContentChange = (noteId: number, value: string): void => {
    this.debounceManager.debounce(
      noteId,
      async () => {
        const ctrl = this.activeController;
        if (ctrl) {
          await ctrl.updateNote(noteId, { value });
        }
      },
      300,
    );
  };

  /** 削除リクエストハンドラー（ダイアログを開く） */
  public handleRequestDelete = (noteId: number): void => {
    this.deleteDialog.open(noteId);
    this.isDeleteDialogOpen = this.deleteDialog.isOpen;
    this.deletingNoteId = this.deleteDialog.deletingId;
  };

  /** 削除確認ダイアログを閉じる */
  public handleCloseDeleteDialog = (): void => {
    this.deleteDialog.close();
    this.isDeleteDialogOpen = false;
    this.deletingNoteId = undefined;
  };

  /** 削除確定ハンドラー */
  public handleConfirmDelete = async (): Promise<void> => {
    const ctrl = this.activeController;
    if (this.deletingNoteId !== undefined && ctrl) {
      const deletedId = this.deletingNoteId;
      await ctrl.deleteNote(deletedId);

      this.noteModeMap.delete(deletedId);
      if (this.activeNoteId === deletedId) {
        const remaining = this.effectiveNotes.filter((n) => n.id !== deletedId);
        this.activeNoteId = remaining[0]?.id;
      }
    }
    this.handleCloseDeleteDialog();
  };

  /** ヘッダーツールバーの描画 */
  private renderHeader(): HTMLTemplateResult {
    return html`
      <div class="notes-view__header">
        <search-input
          class="notes-view__search"
          size="s"
          placeholder="メモを検索..."
          .value=${this.searchQuery}
          @search-input=${this.handleSearchInput}
        ></search-input>

        <div class="notes-view__actions">
          <wa-tooltip
            for="notes-view-btn-add"
            placement="bottom"
            trigger="hover"
          >
            新規ページを追加
          </wa-tooltip>
          <wa-button
            id="notes-view-btn-add"
            class="notes-view__btn-add"
            variant="neutral"
            appearance="plain"
            size="s"
            aria-label="新規ページを追加"
            @click=${this.handleOpenAddDialog}
          >
            <wa-icon
              library="my-icons"
              name="plus-solid-full"
              label="新規ページを追加"
            ></wa-icon>
          </wa-button>
        </div>
      </div>
    `;
  }

  /** ノート選択セレクトボックス（wa-select）の描画 */
  private renderSelector(notes: NoteItemRecord[]): HTMLTemplateResult {
    const activeId = this.effectiveActiveNoteId;

    return html`
      <div class="notes-view__selector">
        <wa-select
          class="notes-view__select"
          size="s"
          .value=${String(activeId ?? "")}
          @change=${this.handleSelectChange}
        >
          ${notes.map((note, index) => {
            const title = note.title || extractNoteTitle(note.value, index + 1);
            const prefix =
              this.showTabId && note.id !== undefined ? `#${note.id} ` : "";
            const labelText = `${prefix}${title}`;
            const isSelected = note.id === activeId;
            return html`
              <wa-option
                value=${String(note.id)}
                .selected=${isSelected}
                .label=${labelText}
              >
                ${labelText}
              </wa-option>
            `;
          })}
        </wa-select>
      </div>
    `;
  }

  /** Markdown エディタ領域の描画 */
  private renderEditor(activeNote: NoteItemRecord): HTMLTemplateResult {
    const themeMode = this.theme === "dark" ? "dark" : "light";

    return html`
      <div class="notes-view__editor">
        <markdown-editor-preview
          .value=${activeNote.value}
          .mode=${this.currentEditorMode}
          .themeMode=${themeMode}
          .darkTheme=${"soft"}
          .showDeleteButton=${true}
          ?show-delete-button=${true}
          .commands=${NotesView.NOTE_COMMANDS}
          @copy-jump-tag=${this.handleCopyJumpTag}
          @mode-change=${(e: CustomEvent<{ mode: MarkdownDisplayMode }>) =>
            this.handleModeChange(e.detail.mode)}
          @markdown-change=${(e: CustomEvent<{ value: string }>) =>
            activeNote.id !== undefined &&
            this.handleContentChange(activeNote.id, e.detail.value)}
          @markdown-delete=${() =>
            activeNote.id !== undefined &&
            this.handleRequestDelete(activeNote.id)}
          @markdown-request-delete=${() =>
            activeNote.id !== undefined &&
            this.handleRequestDelete(activeNote.id)}
        ></markdown-editor-preview>
      </div>
    `;
  }

  /** 削除確認ダイアログの描画 */
  private renderDeleteDialog(): HTMLTemplateResult {
    return html`
      <wa-dialog
        class="notes-view__delete-dialog"
        label="ページの削除"
        ?open=${this.isDeleteDialogOpen}
        @wa-after-hide=${this.handleCloseDeleteDialog}
      >
        <p>このページを削除しますか？この操作は取り消せません。</p>
        <wa-button
          slot="footer"
          variant="neutral"
          appearance="plain"
          size="s"
          @click=${this.handleCloseDeleteDialog}
        >
          キャンセル
        </wa-button>
        <wa-button
          slot="footer"
          variant="danger"
          size="s"
          @click=${this.handleConfirmDelete}
        >
          削除
        </wa-button>
      </wa-dialog>
    `;
  }

  /** 新規作成ダイアログの描画 */
  private renderAddDialog(): HTMLTemplateResult {
    const dialogLabel = this.showTabId
      ? "新規ノートの作成"
      : "新規スクラッチの作成";

    return html`
      <wa-dialog
        class="notes-view__add-dialog"
        label=${dialogLabel}
        ?open=${this.isAddDialogOpen}
        @wa-after-hide=${this.handleCloseAddDialog}
      >
        <div class="notes-view__add-form">
          <wa-input
            class="notes-view__input-title"
            placeholder="タイトルを入力..."
            .value=${this.inputTitle}
            @input=${this.handleTitleInput}
            @wa-input=${this.handleTitleInput}
            @keydown=${this.handleTitleKeyDown}
            autofocus
          ></wa-input>
        </div>
        <wa-button
          slot="footer"
          variant="neutral"
          appearance="plain"
          size="s"
          @click=${this.handleCloseAddDialog}
        >
          キャンセル
        </wa-button>
        <wa-button
          slot="footer"
          class="notes-view__btn-confirm-add"
          variant="brand"
          size="s"
          @click=${this.handleConfirmAddNote}
        >
          作成
        </wa-button>
      </wa-dialog>
    `;
  }

  /** メインレンダリング */
  public override render(): HTMLTemplateResult {
    const totalNotes = this.effectiveNotes;
    const filtered = this.filteredNotes;
    const activeNote = this.activeNote;

    return html`
      <div class="notes-view">
        ${this.renderHeader()}
        ${
          totalNotes.length === 0
            ? html`<div class="notes-view__empty">
                メモがありません。「+」ボタンから新規ページを追加してください。
              </div>`
            : filtered.length === 0
              ? html`<div class="notes-view__no-results">
                  一致するメモが見つかりません。
                </div>`
              : html`
                  ${this.renderSelector(filtered)}
                  ${activeNote ? this.renderEditor(activeNote) : html``}
                `
        }
        ${this.renderDeleteDialog()} ${this.renderAddDialog()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "notes-view": NotesView;
  }
}
